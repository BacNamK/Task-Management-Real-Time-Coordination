'use server';

import { api } from '../../../lib/server/api-client';
import type {
    projectCollections,
    projectMember,
    projectMemberSearchResult,
} from '../../project/service/project.type';

const PROJECT_MEMBERS_API_PATH = '/project-members';

export async function getMembers(projectUuid: string) {
    return api.get<projectMember[]>(`${PROJECT_MEMBERS_API_PATH}/${encodeURIComponent(projectUuid)}`);
}

export async function getAll() {
    return api.get<projectCollections>(PROJECT_MEMBERS_API_PATH);
}

export async function checkMember(projectUuid: string, userName: string) {
    const params = new URLSearchParams({ projectUuid, userName });
    return api.get<projectMemberSearchResult>(`${PROJECT_MEMBERS_API_PATH}/check?${params}`);
}

export async function addMember(projectUuid: string, userId: string) {
    const params = new URLSearchParams({ projectUuid, userId });
    return api.post(`${PROJECT_MEMBERS_API_PATH}/invite?${params}`);
}
