import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: 'automation-logs',
})
export class AutomationLogsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(AutomationLogsGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client connected to automation-logs: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected from automation-logs: ${client.id}`);
  }

  @SubscribeMessage('subscribe_to_logs')
  handleSubscribe(client: Socket, automationId: string) {
    if (!automationId) return;
    this.logger.log(`Client ${client.id} subscribed to logs for automation: ${automationId}`);
    client.join(`automation_${automationId}`);
  }

  @SubscribeMessage('unsubscribe_from_logs')
  handleUnsubscribe(client: Socket, automationId: string) {
    if (!automationId) return;
    this.logger.log(`Client ${client.id} unsubscribed from logs for automation: ${automationId}`);
    client.leave(`automation_${automationId}`);
  }

  emitLog(automationId: string, log: any) {
    this.server.to(`automation_${automationId}`).emit('new_log', log);
  }
}
