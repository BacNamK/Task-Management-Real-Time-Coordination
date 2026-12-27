import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestCustom } from '../../modules/auth/auth-users.types.js';

export const UserId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest<RequestCustom>();
    return req.user.id.toString();
  },
);
