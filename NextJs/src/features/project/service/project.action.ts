'use server';

import { api } from '../../../lib/server/api-client';
import type {
    project,
    projectCollections,
    projectDetail,
} from './project.type';

const PROJECT_API_PATH = '/projects';

export async function getAll() {
    return api.get<projectCollections>(PROJECT_API_PATH);
}

export async function target(uuid: string) {
    return api.get<projectDetail>(`${PROJECT_API_PATH}/target?uuid=${encodeURIComponent(uuid)}`);
}

export async function create(name: string) {
    const normalproject = name.trim();
    if (!normalproject) throw new Error('project name is required');
    return api.post<project>(`${PROJECT_API_PATH}/create`, {
        projectName: normalproject,
    });
}

export async function preview(uuid: string) {
    return api.get(`${PROJECT_API_PATH}/${uuid}/preview`);
}
