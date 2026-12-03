import { Injectable } from '@nestjs/common';
import { prisma } from '../../lib/prisma.Client.js';
import { serializeBigInt } from '../../common/utils/bigint.util.js';

@Injectable()
export class TaskRepository {
  async create(data: any, userId: string) {
    const task = await prisma.$transaction(async (tx) => {
      const createTask = await tx.task.create({
        data: {
          title: data.title,
          description: data.description || null,
          position: data.position,
          dueDate: data.dueDate || null,
          cycleId: data.cycleId ? BigInt(data.cycleId) : null,
          boardId: BigInt(data.boardId),
          creatorId: BigInt(userId),
        },
      });

      if (data.assigneeds?.length) {
        await tx.assigneeds.createMany({
          data: data.assigneeds.map((assignee: { userId: string }) => ({
            taskId: createTask.id,
            userId: BigInt(assignee.userId),
          })),
          skipDuplicates: true,
        });
      }

      return createTask;
    });

    return serializeBigInt(task);
  }

  async get(boardId: bigint) {
    const tasks = await prisma.task.findMany({
      where: {
        boardId: boardId,
      },
    });
    return serializeBigInt(tasks);
  }
  async update(id: bigint, data: any) {
    const task = await prisma.task.update({
      where: {
        id: id,
      },
      data: data,
    });
    return serializeBigInt(task);
  }
  async changePosition(data: {
    taskId: bigint | string;
    cycleId: bigint | string | null;
    position: number;
  }) {
    const taskId = BigInt(data.taskId);
    const cycleId = data.cycleId == null ? null : BigInt(data.cycleId);
    const current = await prisma.task.findUnique({
      where: { id: taskId },
      select: {
        title: true,
        position: true,
        cycleId: true,
        board: { select: { id: true, project: { select: { uuid: true } } } },
        assigneeds: { select: { userId: true } },
      },
    });
    const task = await prisma.task.update({
      where: {
        id: taskId,
      },
      data: {
        cycleId,
        position: data.position,
      },
    });
    return serializeBigInt({
      ...task,
      stageChanged:
        current !== null &&
        (current.position !== data.position || current.cycleId !== cycleId),
      assigneeds: current?.assigneeds ?? [],
      previousStage: current?.position ?? null,
      stagePath: current
        ? `/projects/${current.board.project.uuid}/${current.board.id}?view=boards`
        : null,
    });
  }

  async getComments(taskId: string, currentUserId: string) {
    const comments = await prisma.comments.findMany({
      where: { taskId: BigInt(taskId), isDelete: false },
      include: { user: { select: { id: true, name: true, avatar: true } } },
      orderBy: { id: 'asc' },
    });
    return serializeBigInt(comments.map((comment) => ({
      ...comment,
      canEdit: comment.sendById === BigInt(currentUserId),
    })));
  }

  async createComment(taskId: string, content: string, userId: string) {
    const comment = await prisma.comments.create({
      data: { taskId: BigInt(taskId), sendById: BigInt(userId), content },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
    return serializeBigInt({ ...comment, canEdit: true });
  }

  async updateComment(taskId: string, commentId: string, content: string, userId: string) {
    const result = await prisma.comments.updateMany({
      where: {
        id: BigInt(commentId),
        taskId: BigInt(taskId),
        sendById: BigInt(userId),
        isDelete: false,
      },
      data: { content },
    });
    if (result.count === 0) return null;
    const comment = await prisma.comments.findUnique({
      where: { id: BigInt(commentId) },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
    return comment ? serializeBigInt({ ...comment, canEdit: true }) : null;
  }

  async deleteComment(taskId: string, commentId: string, userId: string) {
    const result = await prisma.comments.updateMany({
      where: {
        id: BigInt(commentId),
        taskId: BigInt(taskId),
        sendById: BigInt(userId),
        isDelete: false,
      },
      data: { isDelete: true },
    });
    return result.count > 0;
  }

  async getQuickTasks(userId: string) {
    const quickTasks = await prisma.quickTask.findMany({
      where: { userId: BigInt(userId) },
      include: {
        task: { include: { board: { include: { project: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return serializeBigInt(quickTasks.map(({ task }) => task));
  }

  async isQuickTask(taskId: string, userId: string) {
    const quickTask = await prisma.quickTask.findUnique({
      where: { userId_taskId: { userId: BigInt(userId), taskId: BigInt(taskId) } },
      select: { taskId: true },
    });
    return { pinned: Boolean(quickTask) };
  }

  async setQuickTask(taskId: string, userId: string, pinned: boolean) {
    const key = { userId_taskId: { userId: BigInt(userId), taskId: BigInt(taskId) } };
    if (pinned) {
      await prisma.quickTask.upsert({
        where: key,
        create: { userId: BigInt(userId), taskId: BigInt(taskId) },
        update: {},
      });
    } else {
      await prisma.quickTask.deleteMany({ where: key.userId_taskId });
    }
    return { pinned };
  }
}
