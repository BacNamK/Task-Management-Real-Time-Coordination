import { HttpException, HttpStatus } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';

function createHttpException(statusCode: HttpStatus, message: string): HttpException {
  return new HttpException(message, statusCode);
}

export const ExceptionHandler = {
  badRequest: (message: string): HttpException =>
    createHttpException(HttpStatus.BAD_REQUEST, message),
  unauthorized: (message: string): HttpException =>
    createHttpException(HttpStatus.UNAUTHORIZED, message),
  forbidden: (message: string): HttpException =>
    createHttpException(HttpStatus.FORBIDDEN, message),
  notFound: (message: string): HttpException =>
    createHttpException(HttpStatus.NOT_FOUND, message),
  conflict: (message: string): HttpException =>
    createHttpException(HttpStatus.CONFLICT, message),
  internal: (message: string): HttpException =>
    createHttpException(HttpStatus.INTERNAL_SERVER_ERROR, message),
  websocket: (message: string): WsException => new WsException(message),
};
