import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { WhatsappService } from './whatsapp.service';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: 'http://localhost:5173',
  },
})
export class WhatsappGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WhatsappGateway.name);

  constructor(private readonly whatsappService: WhatsappService) {
    this.setupEventListeners();
  }

  private setupEventListeners() {
    this.whatsappService.waEvents.on('status', (status) => {
      this.server.emit('wa_status', { status });
    });

    this.whatsappService.waEvents.on('qr', (qr) => {
      this.server.emit('wa_qr', { qr });
    });

    this.whatsappService.waEvents.on('authenticated', (data) => {
      this.server.emit('wa_authenticated', data);
    });

    this.whatsappService.waEvents.on('error', (message) => {
      this.server.emit('wa_error', { message });
    });

    this.whatsappService.waEvents.on('chats_updated', (chats) => {
      this.server.emit('wa_chats', chats);
    });

    this.whatsappService.waEvents.on('contacts_updated', (contacts) => {
      this.server.emit('wa_contacts', contacts);
    });

    this.whatsappService.waEvents.on('syncing', (isSyncing) => {
      this.server.emit('wa_syncing', { isSyncing });
    });
  }

  async handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);

    const currentStatus = this.whatsappService.getCurrentStatus();

    if (currentStatus === 'ready' || currentStatus === 'authenticated' || currentStatus === 'connected') {
      const authData = this.whatsappService.getAuthData();
      if (authData) {
        client.emit('wa_authenticated', authData);
      }
      
      const chats = this.whatsappService.getChats();
      if (chats && chats.length > 0) {
        client.emit('wa_chats', chats);
      }

      const contacts = this.whatsappService.getContacts();
      if (contacts && contacts.length > 0) {
        client.emit('wa_contacts', contacts);
      }
    }

    client.emit('wa_status', { status: currentStatus });
    client.emit('wa_syncing', { isSyncing: this.whatsappService.getIsSyncing() });

    if (currentStatus === 'qr_ready') {
      const qr = this.whatsappService.getCurrentQr();
      if (qr) {
        client.emit('wa_qr', { qr });
      }
    }

    // Auto-initialize WA client on socket connection if not ready
    if (!this.whatsappService.getClient() && currentStatus !== 'initializing') {
       try {
         await this.whatsappService.initializeClient();
       } catch (e: unknown) {
         const errorMessage = e instanceof Error ? e.message : 'Unknown error';
         client.emit('wa_error', { message: 'Failed to start WhatsApp engine: ' + errorMessage });
       }
    }
  }


  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('initialize_wa')
  async handleInitializeWa() {
     try {
       await this.whatsappService.initializeClient();
     } catch (e) {
       this.logger.error('Failed manual initialization', e);
     }
  }

  @SubscribeMessage('disconnect_wa')
  async handleDisconnectWa() {
     try {
       await this.whatsappService.disconnect();
     } catch (e) {
       this.logger.error('Failed manual disconnect', e);
     }
  }
}
