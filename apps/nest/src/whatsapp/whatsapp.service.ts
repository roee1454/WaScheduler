import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { create, Client, ev } from '@open-wa/wa-automate';
import { WaChat, WaContact } from '@scheduler/types';
import { EventEmitter } from 'events';
import * as fs from 'fs'
import * as path from 'path'
import { ConfigService } from '@nestjs/config';

@Injectable()
export class WhatsappService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(WhatsappService.name);
  private client: Client;
  public readonly waEvents: EventEmitter = new EventEmitter();
  private initializationPromise: Promise<Client> | null = null;
  private currentStatus = 'idle';
  private currentQr: string | null = null;
  private authData: any = null;
  private chats: WaChat[] = [];
  private contacts: WaContact[] = [];
  private isSyncing = false;
  private readonly BOT_SIGNATURE = '\u200B\u200C\u200B';
  private registeredGroupListeners = new Set<string>();

  private getSessionPath(): string {
    const rootPath = path.resolve(process.cwd(), '../../');
    return path.join(rootPath, 'session_data');
  }


  constructor(
    private readonly configService: ConfigService
  ) {
    this.setupGlobalEventListeners();
  }

  async onModuleInit() {
    this.logger.log(`WhatsApp Service initialized. Session path: ${this.getSessionPath()}`);
    void this.initializeClient().catch(err => {
      this.logger.error('Initial background connection failed', err);
    });
  }

  async onModuleDestroy() {
    this.logger.log('Module destroy triggered, cleaning up...');

    const cleanup = async () => {
      if (this.initializationPromise) {
        this.logger.log('Waiting for WhatsApp client initialization to finish before shutdown...');
        try {
          await this.initializationPromise;
        } catch (e) {}
      }

      if (this.client) {
        this.logger.log('Shutting down open-wa client...');
        try {
          await this.client.kill();
          this.logger.log('WhatsApp client killed successfully');
        } catch (e) {
          this.logger.warn('Error killing WhatsApp client during shutdown', e);
        }
      }
    };

    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Cleanup timed out')), 10000)
    );

    try {
      await Promise.race([cleanup(), timeout]);
    } catch (e) {
      this.logger.error('Shutdown cleanup failed or timed out', e);
    }
  }



  private emitStatus(status: string) {
    this.currentStatus = status;
    this.waEvents.emit('status', status);
  }

  public getCurrentStatus() {
    return this.currentStatus;
  }

  public getCurrentQr() {
    return this.currentQr;
  }

  public getAuthData() {
    return this.authData;
  }

  public getIsSyncing() {
    return this.isSyncing;
  }


  private setupGlobalEventListeners() {
    ev.on('qr.**', (qr: string, sessionId: string) => {
      this.logger.log(`QR code received for session ${sessionId}`);
      this.currentQr = qr;
      this.emitStatus('qr_ready');
      this.waEvents.emit('qr', qr);
    });

    ev.on('sessionData.**', (_: any, sessionId: string) => {
      this.logger.log(`Session data received for session ${sessionId}`);
      this.currentQr = null;
      this.emitStatus('authenticated');
      this.waEvents.emit('authenticated', { sessionId });
    });
  }

  async initializeClient() {
    if (this.client) {
      this.logger.log('WhatsApp Client already initialized, ensuring status is ready');
      if (this.currentStatus === 'ready') {
        this.emitStatus('ready');
      } else {
        this.emitStatus('connected');
        void this.syncWaData();
      }
      return;
    }

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.logger.log('Starting WhatsApp Client initialization...');
    this.emitStatus('initializing');

    this.initializationPromise = create({
      sessionId: 'scheduler-session',
      sessionDataPath: this.getSessionPath(),
      multiDevice: true,
      authTimeout: 60,
      blockCrashLogs: true,
      disableSpins: true,
      headless: true,
      useChrome: this.configService.get<string>("NODE_ENV") !== "production",
      restartOnCrash: true,
      cachedPatch: true,
      qrTimeout: 0,
      chromiumArgs: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu',
        '--js-flags="--max-old-space-size=512"'
      ],
    })
      .then(async client => {
        this.client = client;
        this.currentQr = null;
        this.logger.log('WhatsApp Client is ready');

        this.emitStatus('connected');
        void this.syncWaData();

        client.onStateChanged(async state => {
          this.logger.log(`WhatsApp state changed: ${state}`);
          if (state === 'CONNECTED') {
            void this.syncWaData();
          } else if (state === 'CONFLICT' || state === 'UNLAUNCHED') {
            void client.forceRefocus();
          }
        });

        client.onAnyMessage(async message => {
          this.waEvents.emit('message', message);
        });

        (client as any).onGlobalParticipantsChanged(async (participantEvent: any) => {
          if (participantEvent.action === 'add') {
            this.waEvents.emit('participant_joined', participantEvent);
          } else if (participantEvent.action === 'remove') {
            this.waEvents.emit('participant_left', participantEvent);
          }
        });



        return client;
      })
      .catch((err: unknown) => {
        this.logger.error('Failed to initialize WhatsApp client', err);
        const errorMessage = err instanceof Error ? err.message : String(err);
        this.waEvents.emit('error', errorMessage);
        this.emitStatus('error');
        this.initializationPromise = null;
        throw err;
      });

    return this.initializationPromise;
  }

  getClient() {
    return this.client;
  }

  getChats(): WaChat[] {
    return this.chats;
  }

  getContacts(): WaContact[] {
    return this.contacts;
  }

  async disconnect() {
    this.logger.log('Disconnecting open-wa client...');
    if (this.client) {
      try {
        await this.client.logout();
      } catch (e) {
        this.logger.warn('Error during logout', e);
      }
      try {
        await this.client.kill();
      } catch (e) {
        this.logger.warn('Error during kill', e);
      }
      this.client = null as any;
    }

    this.initializationPromise = null;
    this.currentQr = null;
    this.authData = null;

    const sessionPath = this.getSessionPath();
    this.logger.log(`Removing session data folder: ${sessionPath}`);

    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      if (fs.existsSync(sessionPath)) {
        for (let i = 0; i < 3; i++) {
          try {
            fs.rmSync(sessionPath, { recursive: true, force: true });
            this.logger.log('Session data removed successfully');
            break;
          } catch (e) {
            this.logger.warn(`Failed to remove session data (attempt ${i + 1}/3), retrying...`);
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      } else {
        this.logger.warn('Session data folder not found for cleanup');
      }
    } catch (e) {
      this.logger.error('Final failure to remove session data', e);
    }

    this.emitStatus('idle');
  }

  public isSentByBot(msg: any): boolean {
    if (!msg) return false;
    
    const body = msg.body || msg.content || '';
    return typeof body === 'string' && body.includes(this.BOT_SIGNATURE);
  }

  async sendMessage(to: string, content: string, mentionedJidList: string[] = []) {
    if (!this.client && this.initializationPromise) {
      this.logger.log('Waiting for WhatsApp client to initialize...');
      await this.initializationPromise;
    }

    if (!this.client) {
      throw new Error('WhatsApp client is not initialized');
    }

    const readyStatuses = ['ready', 'authenticated', 'connected'];
    if (!readyStatuses.includes(this.currentStatus)) {
      throw new Error(`WhatsApp client is not ready (status: ${this.currentStatus})`);
    }

    if (!to || typeof to !== 'string' || (!to.endsWith('@g.us') && !to.endsWith('@c.us'))) {
      throw new Error(`Invalid WhatsApp target ID: ${to}`);
    }

    const contentWithSignature = content + this.BOT_SIGNATURE;

    try {
      if (mentionedJidList && mentionedJidList.length > 0) {
        return await this.client.sendTextWithMentions(to as any, contentWithSignature, false, mentionedJidList as any[]);
      }
      return await this.client.sendText(to as any, contentWithSignature);
    } catch (err) {
      const message = err instanceof Error ? err.message : JSON.stringify(err);
      throw new Error(`sendText failed for ${to}: ${message}`);
    }
  }

  async reply(to: string, content: string, quotedMsgId: string, mentionedJidList: string[] = []) {
    if (!this.client && this.initializationPromise) {
      await this.initializationPromise;
    }

    if (!this.client) {
      throw new Error('WhatsApp client is not initialized');
    }

    if (this.currentStatus !== 'ready' && this.currentStatus !== 'authenticated') {
      throw new Error(`WhatsApp client is not ready (current status: ${this.currentStatus})`);
    }

    const contentWithSignature = content + this.BOT_SIGNATURE;
    return this.client.reply(to as any, contentWithSignature as any, quotedMsgId as any, false);
  }

  async removeParticipant(chatId: string, contactId: string) {
    if (!this.client) throw new Error('WhatsApp client is not initialized');
    return this.client.removeParticipant(chatId as any, contactId as any);
  }

  async isBotAdmin(chatId: string): Promise<boolean> {
    if (!this.client) return false;
    if (!chatId.endsWith('@g.us')) return false;
    
    try {
      const admins = await this.client.getGroupAdmins(chatId as any);
      const me = await this.client.getMe();
      const myId = me.me._serialized;
      return admins.includes(myId as any);
    } catch (e) {
      this.logger.error(`Failed to check if bot is admin in ${chatId}`, e);
      return false;
    }
  }

  private async syncWaData() {
    if (!this.client || this.isSyncing) {
      if (this.isSyncing) this.logger.log('Data synchronization already in progress, skipping...');
      return;
    }

    try {
      this.logger.log('Starting data synchronization...');
      this.isSyncing = true;
      this.waEvents.emit('syncing', true);

      const me = await this.client.getMe();
      if (me) {
        this.authData = {
          phoneNumber: me.me.user,
          name: me.pushname || me.name || 'משתמש WhatsApp',
          imgThumbnail: me.profilePicThumb,
          isContactSyncCompleted: me.isContactSyncCompleted
        };
        this.waEvents.emit('authenticated', this.authData);
      }

      const [chats, contacts] = await Promise.all([
        this.client.getAllChats() as unknown as WaChat[],
        this.client.getAllContacts() as unknown as WaContact[],
      ]);

      this.chats = chats;
      this.contacts = contacts;

      chats.filter(c => c.id.endsWith('@g.us')).forEach(chat => {
        if (this.registeredGroupListeners.has(chat.id)) return;
        
        this.client.onParticipantsChanged(chat.id as any, (event: any) => {
          if (event.action === 'add') {
            this.waEvents.emit('participant_joined', { ...event, chatId: chat.id });
          } else if (event.action === 'remove') {
            this.waEvents.emit('participant_left', { ...event, chatId: chat.id });
          }
        });
        this.registeredGroupListeners.add(chat.id);
      });

      this.logger.log(`Sync completed: ${chats.length} chats, ${contacts.length} contacts`);

      this.waEvents.emit('chats_updated', chats);
      this.waEvents.emit('contacts_updated', contacts);
      this.isSyncing = false;
      this.waEvents.emit('syncing', false);

      await new Promise(resolve => setTimeout(resolve, 3000));

      this.emitStatus('ready');
    } catch (e) {
      this.logger.error('Failed to sync WhatsApp data', e);
      this.isSyncing = false;
      this.waEvents.emit('syncing', false);
      this.emitStatus('ready');
    }
  }
}
