import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';

import { UsersModule } from './modules/users/user.Module.js';
import { ProjectMembersModule } from './modules/project_members/project_members.module.js';
import { projectModule } from './modules/projects/project.Module.js';
import { AuthMiddleware } from './modules/auth/auth.middleware.js';
import { AuthUsersModule } from './modules/auth/auth-users.module.js';
import { LoggingMiddleware } from './common/logging/logging.middleware.js';
import { BoardModule } from './modules/boards/board.Module.js';
import { TaskModule } from './modules/tasks/task.Module.js';
import { CycleModule } from './modules/cycles/cycle.module.js';
import { ConOneModel } from './realtime/realtime.module.js';
import { APP_GUARD } from '@nestjs/core';
import { WsAuthGuard } from './modules/auth/ws.auth.guard.js';

import { AppCacheModule } from './infrastructure/cache/redis-cache.module.js';
import { RedisModule } from './infrastructure/redis/redis.module.js';
import { NotificationsModule } from './modules/notifications/notification.Module.js';
import { PermissionsModule } from './modules/permissions/permissions.module.js';
import { ExceptionModule } from './common/exceptions/exception.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    ObserveModule.forRoot({
      appKey: 'YOUR_APP_KEY',
      appSecret: 'YOUR_APP_SECRET',
      serviceId: 'NestJs',
    }),
    UsersModule,
    ProjectMembersModule,
    projectModule,
    BoardModule,
    CycleModule,
    TaskModule,
    AuthUsersModule,
    ConOneModel,
    AppCacheModule,
    RedisModule,
    NotificationsModule,
    PermissionsModule,
    ExceptionModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useExisting: WsAuthGuard }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('*');
    consumer.apply(LoggingMiddleware).forRoutes('*');
  }
}
