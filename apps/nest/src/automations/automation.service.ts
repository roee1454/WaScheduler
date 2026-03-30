import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AutomationEntity } from './entities/automation.entity';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { 
  AutomationTriggerType, 
  AutomationConditionType, 
  AutomationActionType,
  IAutomation,
  LogLevel,
} from '@scheduler/types';
import { AutomationLogsService } from './automation-logs.service';

@Injectable()
export class AutomationService implements OnModuleInit {
  private readonly logger = new Logger(AutomationService.name);

  constructor(
    @InjectRepository(AutomationEntity)
    private readonly automationRepository: Repository<AutomationEntity>,
    private readonly whatsappService: WhatsappService,
    private readonly logsService: AutomationLogsService,
  ) {}

  onModuleInit() {
    this.setupListeners();
  }

  private setupListeners() {
    this.whatsappService.waEvents.on('message', async (msg) => {
      if (this.whatsappService.isSentByBot(msg)) {
        this.logger.debug(`Ignoring bot-sent message ${msg.id} to prevent recursion.`);
        return;
      }

      this.logger.debug(`Incoming message: from=${msg.from}, to=${msg.to}, chatId=${msg.chatId}, fromMe=${msg.fromMe}, body=${msg.body?.substring(0, 20)}...`);

      const botMe = await this.whatsappService.getAuthData();
      const myNumber = botMe?.phoneNumber;
      const isMentioned = msg.mentionedJidList?.some((jid: string) => jid.includes(myNumber)) || 
                          msg.body?.includes(`@${myNumber}`);

      if (isMentioned) {
        await this.evaluateAutomations(AutomationTriggerType.MENTIONED, msg);
      }

      await this.evaluateAutomations(AutomationTriggerType.MESSAGE_RECEIVED, msg);
    });

    this.whatsappService.waEvents.on('group_update', async (data) => {
      await this.evaluateAutomations(AutomationTriggerType.GROUP_UPDATED, data);
    });

    this.whatsappService.waEvents.on('participant_joined', async (data) => {
      await this.evaluateAutomations(AutomationTriggerType.PARTICIPANT_JOINED, data);
    });

    this.whatsappService.waEvents.on('participant_left', async (data) => {
      await this.evaluateAutomations(AutomationTriggerType.PARTICIPANT_LEFT, data);
    });
  }

  private async evaluateAutomations(triggerType: AutomationTriggerType, data: any) {
    const botMe = await this.whatsappService.getAuthData();
    const myNumber = botMe?.phoneNumber;
    if (!myNumber) return;

    const automations = await this.automationRepository.find({
      where: { enabled: true, phoneNumber: myNumber },
    });

    for (const automation of automations) {
      if (automation.trigger.type === triggerType) {
        if (data.fromMe && !automation.allowSelf) {
          this.logger.debug(`Skipping automation ${automation.name} because msg is fromMe and allowSelf is disabled`);
          continue;
        }

        await this.logsService.log(automation.id, LogLevel.DEBUG, `Trigger matched: ${triggerType}`, { triggerType });

        const targetMatched = this.checkTarget(automation, data);
        if (!targetMatched) {
          await this.logsService.log(automation.id, LogLevel.DEBUG, `Target check failed: ${data.chatId || data.from} is not in allowed list`);
          continue;
        }

        const conditionsMatched = await this.checkConditions(automation, data);
        if (!conditionsMatched) {
          await this.logsService.log(automation.id, LogLevel.DEBUG, `Conditions check failed`);
          continue;
        }
        
        this.logger.log(`Automation matched: ${automation.name} (${automation.id})`);
        await this.logsService.log(automation.id, LogLevel.INFO, `Executing actions...`);
        await this.executeActions(automation, data);
      }
    }
  }

  private checkTarget(automation: IAutomation, data: any): boolean {
    const chat = data.chatId || data.from || (data.chat && data.chat.id);
    if (!chat) return false;

    this.logger.debug(`Checking target for automation ${automation.name}: chat=${chat}, targetId=${automation.targetId}`);

    if (automation.targetId === 'all') return true;
    if (automation.targetId === 'all_groups' && chat.endsWith('@g.us')) return true;
    if (automation.targetId === 'all_contacts' && !chat.endsWith('@g.us')) return true;
    
    const targets = automation.targetId.split(',').map(id => id.trim()).filter(Boolean);
    return targets.includes(chat);
  }

  private async checkConditions(automation: IAutomation, data: any): Promise<boolean> {
    if (!automation.conditions || automation.conditions.length === 0) {
      await this.logsService.log(automation.id, LogLevel.DEBUG, `No conditions to check`);
      return true;
    }

    for (const condition of automation.conditions) {
      const isMet = await this.evaluateCondition(condition, data);
      if (!isMet) {
        await this.logsService.log(automation.id, LogLevel.DEBUG, `Condition [${condition.type}] NOT met with value: ${JSON.stringify(condition.value)}`);
        return false;
      }
      await this.logsService.log(automation.id, LogLevel.DEBUG, `Condition [${condition.type}] met`);
    }

    return true;
  }

  private async evaluateCondition(condition: any, data: any): Promise<boolean> {
    const content = data.body || data.content || '';
    
    switch (condition.type) {
      case AutomationConditionType.CONTAINS:
        return content.toLowerCase().trim().includes(condition.value.toLowerCase().trim());
      case AutomationConditionType.NOT_CONTAINS:
        return !content.toLowerCase().includes(condition.value.toLowerCase());
      case AutomationConditionType.EQUALS:
        return content.toLowerCase().trim() === condition.value.toLowerCase().trim();
      case AutomationConditionType.SENDER_IS: {
        const sender = data.from || data.sender?.id || (data.fromMe ? (await this.whatsappService.getAuthData())?.phoneNumber : null);
        return sender === condition.value || (data.fromMe && condition.value === 'me');
      }
      case AutomationConditionType.IS_MEDIA:
        return data.isMedia || data.type === 'image' || data.type === 'video' || data.type === 'audio' || data.type === 'ptt';
      case AutomationConditionType.WEEKDAY_IS:
        const today = new Date().getDay();
        const targetDays = Array.isArray(condition.value) ? condition.value : [parseInt(condition.value, 10)];
        return targetDays.includes(today);
      case AutomationConditionType.MESSAGE_LENGTH_GT:
        return content.length > parseInt(condition.value, 10);
      case AutomationConditionType.SENDER_NOT_IN_CONTACTS: {
        const senderId = data.from || data.sender?.id;
        const contactList = this.whatsappService.getContacts();
        return !contactList.some(c => c.id === senderId);
      }
      case AutomationConditionType.TIME_BETWEEN:
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        const [start, end] = condition.value.split('-').map((t: string) => {
          const [h, m] = t.split(':').map(Number);
          return h * 60 + m;
        });
        if (start <= end) {
          return currentTime >= start && currentTime <= end;
        } else {
          return currentTime >= start || currentTime <= end;
        }
      case AutomationConditionType.IS_MENTIONED:
        const botMe = await this.whatsappService.getAuthData();
        const myNumber = botMe?.phoneNumber;
        return data.mentionedJidList?.some((jid: string) => jid.includes(myNumber)) || 
               content.includes(`@${myNumber}`);
      default:
        return false;
    }
  }

  private async executeActions(automation: IAutomation, data: any) {  
    const contextualTarget = data.chatId || data.from || (data.chat && data.chat.id);
    const targetId = automation.targetId || 'all';
    const isBroadTarget = ['all', 'all_groups', 'all_contacts'].some(t => targetId.includes(t));
    
    const targetJid = (isBroadTarget || targetId.includes(','))
      ? (contextualTarget || targetId.split(',')[0])
      : targetId;

    for (const action of automation.actions) {
      try {
        await this.logsService.log(automation.id, LogLevel.INFO, `Executing action: ${action.type}`);
        switch (action.type) {
          case AutomationActionType.SEND_MESSAGE: {
            const { content, mentionedJidList } = this.extractMentions(action.params.content, data.sender?.id || data.from);
            await this.whatsappService.sendMessage(targetJid, content, mentionedJidList);
            break;
          }
          case AutomationActionType.REPLY_TO_MESSAGE: {
            const { content, mentionedJidList } = this.extractMentions(action.params.content, data.sender?.id || data.from);
            if (data.id) {
              await this.whatsappService.reply(contextualTarget, content, data.id, mentionedJidList);
            } else {
              await this.whatsappService.sendMessage(contextualTarget, content, mentionedJidList);
            }
            break;
          }
          case AutomationActionType.KICK_PARTICIPANT:
            if (targetJid.endsWith('@g.us')) {
              const toKick = data.from || data.sender?.id;
              if (toKick) {
                const isAdmin = await this.whatsappService.isBotAdmin(targetJid);
                if (isAdmin) {
                  await this.whatsappService.removeParticipant(targetJid, toKick);
                } else {
                  this.logger.warn(`Skipping KICK_PARTICIPANT: Bot is not an admin in ${targetJid}`);
                  await this.logsService.log(automation.id, LogLevel.WARN, `Kick failed: Bot is not an admin in group`);
                }
              }
            }
            break;
          default:
            this.logger.warn(`Unknown action type: ${action.type}`);
        }
        await this.logsService.log(automation.id, LogLevel.INFO, `Action ${action.type} executed successfully`);
      } catch (err: any) {
        this.logger.error(`Failed to execute action ${action.type} for automation ${automation.id}`, err);
        await this.logsService.log(automation.id, LogLevel.ERROR, `Action ${action.type} failed: ${err.message || String(err)}`);
      }
    }
  }

  private extractMentions(text: string, senderJid?: string): { content: string, mentionedJidList: string[] } {
    let content = text;
    const mentionedJidList: string[] = [];

    // Resolve @{sender} placeholder
    if (senderJid && content.includes('@{sender}')) {
      const senderNumber = senderJid.split('@')[0];
      content = content.replace(/@\{sender\}/g, `@${senderNumber}`);
      if (!mentionedJidList.includes(senderJid)) {
        mentionedJidList.push(senderJid);
      }
    }

    // Extract valid JID mentions (format: @12345678@c.us)
    const jidRegex = /@(\d+@c\.us)/g;
    const matches = [...content.matchAll(jidRegex)];
    
    for (const match of matches) {
      const fullJid = match[1];
      if (!mentionedJidList.includes(fullJid)) {
        mentionedJidList.push(fullJid);
      }
      // Reformat the text to be @number as required by sendTextWithMentions doc
      const number = fullJid.split('@')[0];
      content = content.replace(match[0], `@${number}`);
    }

    return { content, mentionedJidList };
  }
}
