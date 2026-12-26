import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import type { Request, Response } from 'express';
import { getExceptionMessage } from './exception-message.js';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    if (host.getType() === 'ws') {
      const client = host.switchToWs().getClient<{
        emit: (event: string, payload: unknown) => void;
      }>();
      const payload =
        exception instanceof WsException
          ? exception.getError()
          : { statusCode: 500, message: getExceptionMessage(exception) };

      client.emit('exception', payload);
      return;
    }

    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: getExceptionMessage(exception),
    });
  }
}
