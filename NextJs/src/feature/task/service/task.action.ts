'use server';

import { api } from '../../../service/api.Interceptor';
import { getSessionUser } from '../../../lib/auth/auth.session';
import type { Task, TaskCreate } from './task.type';

const TASK_API_PATH = '/task';

export async function createTask(dataTask: TaskCreate) {
    return await api.post(`${TASK_API_PATH}/create`, dataTask);
}
export async function getTask(boardId: string) {
    return await api.get(`${TASK_API_PATH}?boardId=${boardId}`);
}

export async function updateTask(id: string, data: any) {
    return await api.patch(`${TASK_API_PATH}/${id}`, data);
}

export async function changePositionTask(taskId: string, cycleId: string | null, position: number) {
    return await api.patch(`${TASK_API_PATH}/position`, { taskId, cycleId, position });
}

export async function getQuickTasks() {
    return await api.get<Task[]>(`${TASK_API_PATH}/quick`);
}

export async function isQuickTask(taskId: string) {
    return await api.get<{ pinned: boolean }>(`${TASK_API_PATH}/${taskId}/quick`);
}

export async function setQuickTask(taskId: string, pinned: boolean) {
    return await api.patch<{ pinned: boolean }>(`${TASK_API_PATH}/${taskId}/quick`, { pinned });
}

export interface TaskComment {
    id: string;
    content: string;
    taskId: string;
    sendById: string;
    createdAt?: string;
    canEdit: boolean;
    user: { id: string; name: string; avatar: string | null };
}

export async function getTaskComments(taskId: string) {
    const [comments, session] = await Promise.all([
        api.get<TaskComment[]>(`${TASK_API_PATH}/${taskId}/comments`),
        getSessionUser(),
    ]);
    const currentUserId = session?.user?.id;
    return comments.map((comment) => ({
        ...comment,
        canEdit: Boolean(currentUserId && comment.sendById === currentUserId),
    }));
}

export async function createTaskComment(taskId: string, content: string) {
    return api.post<TaskComment>(`${TASK_API_PATH}/${taskId}/comments`, { content });
}

export async function updateTaskComment(taskId: string, commentId: string, content: string) {
    return api.patch<TaskComment>(`${TASK_API_PATH}/${taskId}/comments/${commentId}`, { content });
}

export async function deleteTaskComment(taskId: string, commentId: string) {
    return api.delete<{ deleted: boolean }>(`${TASK_API_PATH}/${taskId}/comments/${commentId}`);
}
