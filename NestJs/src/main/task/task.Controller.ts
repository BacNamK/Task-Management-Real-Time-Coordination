import { Body, Controller, Delete, Get, Patch, Post, Query, Param } from '@nestjs/common';
import { TaskService } from './task.Service.js';
import { TaskDto } from './task.Dto.js';
import { UserId } from '../../common/decorators/decorator-id.js';

@Controller('task')
export class TaskController {
  constructor(private readonly Service: TaskService) {}

  @Get('/get')
  async get(@Query('boardId') boardId: bigint) {
    return await this.Service.get(boardId);
  }

  @Post('/create')
  async create(@Body() data: TaskDto, @UserId() userId: string) {
    return await this.Service.create(data, userId);
  }

  @Patch('/update')
  async update(
    @Query('id') id: bigint,
    @Body() data: any,
    @UserId() userId: bigint,
  ) {
    return await this.Service.update(id, data, userId);
  }
  @Patch('/position')
  async changePosition(
    @Body() data: { taskId: string; cycleId: string | null; position: number },
    @UserId() userId: string,
  ) {
    return await this.Service.changePosition(data, userId);
  }

  @Get('/:id/comments')
  async getComments(@Param('id') id: string, @UserId() userId: string) {
    return await this.Service.getComments(id, userId);
  }

  @Post('/:id/comments')
  async createComment(
    @Param('id') id: string,
    @Body() data: { content: string },
    @UserId() userId: string,
  ) {
    return await this.Service.createComment(id, data.content, userId);
  }

  @Patch('/:taskId/comments/:commentId')
  async updateComment(
    @Param('taskId') taskId: string,
    @Param('commentId') commentId: string,
    @Body() data: { content: string },
    @UserId() userId: string,
  ) {
    return await this.Service.updateComment(taskId, commentId, data.content, userId);
  }

  @Delete('/:taskId/comments/:commentId')
  async deleteComment(
    @Param('taskId') taskId: string,
    @Param('commentId') commentId: string,
    @UserId() userId: string,
  ) {
    return await this.Service.deleteComment(taskId, commentId, userId);
  }

  @Get('/quick')
  async getQuickTasks(@UserId() userId: string) {
    return await this.Service.getQuickTasks(userId);
  }

  @Get('/:id/quick')
  async isQuickTask(@Param('id') id: string, @UserId() userId: string) {
    return await this.Service.isQuickTask(id, userId);
  }

  @Patch('/:id/quick')
  async setQuickTask(
    @Param('id') id: string,
    @Body() data: { pinned: boolean },
    @UserId() userId: string,
  ) {
    return await this.Service.setQuickTask(id, userId, data.pinned);
  }
}
