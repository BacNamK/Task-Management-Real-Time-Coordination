import { HttpException } from '@nestjs/common';

/**
 * Extracts the message returned by the centralized HTTP exception handler.
 * Keep Nest's validation message arrays intact so clients can show every error.
 */
export function getExceptionMessage(exception: unknown): unknown {
  if (exception instanceof HttpException) {
    const body = exception.getResponse();

    if (typeof body === 'string') return body;
    if (body && typeof body === 'object' && 'message' in body) {
      return body.message;
    }
  }

  if (exception instanceof Error) return exception.message;

  return 'Internal server error';
}
