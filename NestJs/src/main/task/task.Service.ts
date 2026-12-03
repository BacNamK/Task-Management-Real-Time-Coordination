import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { TaskDto } from './task.Dto.js';
import { TaskRepository } from './task.Repository.js';
import { NotificationService } from '../notification/notification.Service.js';

@Injectable()
export class TaskService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly notificationService: NotificationService,
  ) {}
  async create(dataRequest: TaskDto, userId: string) {
    const result = await this.taskRepository.create(dataRequest, userId);

    if (result) {
      const createdTask = JSON.parse(result) as {
        id: string;
        title: string;
      };
      try {
        await this.notificationService.handleAssigneeds(
          userId,
          createdTask,
          dataRequest.assigneeds,
          dataRequest.link ?? '',
        );
      } catch (error) {
        // Notification failures must not turn a persisted task into a failed create.
        console.error('Failed to notify task assignees:', error);
      }
    }

    return result;
  }

  async get(boardId: bigint) {
    return await this.taskRepository.get(boardId);
  }

  async update(id: bigint, data: any, userId: bigint) {
    // Kiểm tra user có quyền update task không? if không thì throw error

    return await this.taskRepository.update(id, data);
  }

  async changePosition(data: {
    taskId: bigint | string;
    cycleId: bigint | string | null;
    position: number;
  }, userId: string) {
    const result = await this.taskRepository.changePosition(data);
    const moved = JSON.parse(result) as {
      stageChanged: boolean;
      title: string;
      id: string;
      position: number;
      previousStage: number | null;
      stagePath: string | null;
      assigneeds: Array<{ userId: string }>;
    };
    if (moved.stageChanged) {
      await this.notificationService.handleTaskStageChanged(
        userId,
        moved,
        moved.assigneeds,
        moved.previousStage,
        moved.position,
        moved.stagePath,
      );
    }
    return JSON.stringify({
      id: moved.id,
      cycleId: data.cycleId?.toString() ?? null,
      position: moved.position,
    });
  }

  async getComments(taskId: string, userId: string) {
    return await this.taskRepository.getComments(taskId, userId);
  }

  async createComment(taskId: string, content: string, userId: string) {
    const normalizedContent = content?.trim();
    if (!normalizedContent) throw new BadRequestException('Comment cannot be empty');
    return await this.taskRepository.createComment(taskId, normalizedContent, userId);
  }

  async updateComment(taskId: string, commentId: string, content: string, userId: string) {
    const normalizedContent = content?.trim();
    if (!normalizedContent) throw new BadRequestException('Comment cannot be empty');
    const comment = await this.taskRepository.updateComment(taskId, commentId, normalizedContent, userId);
    if (!comment) throw new ForbiddenException('You can only edit your own comments');
    return comment;
  }

  async deleteComment(taskId: string, commentId: string, userId: string) {
    const deleted = await this.taskRepository.deleteComment(taskId, commentId, userId);
    if (!deleted) throw new ForbiddenException('You can only delete your own comments');
    return { deleted: true };
  }

  async getQuickTasks(userId: string) {
    return await this.taskRepository.getQuickTasks(userId);
  }

  async isQuickTask(taskId: string, userId: string) {
    return await this.taskRepository.isQuickTask(taskId, userId);
  }

  async setQuickTask(taskId: string, userId: string, pinned: boolean) {
    return await this.taskRepository.setQuickTask(taskId, userId, pinned);
  }
}
