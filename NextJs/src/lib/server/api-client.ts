import 'server-only';

import { getServiceToken } from './service-token';
import { getSessionUser } from '../auth/auth.session';
import { redirect } from 'next/navigation';

const BASE_URL = process.env.NEXT_PRIVATE_API_URL;

type RequestOptions = Omit<RequestInit, 'body'> & {
    body?: unknown;
};

export class ApiError extends Error {
    constructor(
        message: string,
        public readonly status: number
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { body, headers, ...rest } = options;
    const session = await getSessionUser();
    const userUuid = session?.user?.uuid;

    if (!userUuid) {
        redirect('/login');
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...rest,
        headers: {
            ...headers,
            'Content-Type': 'application/json',
            'User-Uuid': userUuid,
            Authorization: `Bearer ${await getServiceToken(userUuid)}`,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new ApiError(error?.message ?? `HTTP Error: ${response.status}`, response.status);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}

export const api = {
    get: <T>(url: string, options?: RequestOptions) =>
        request<T>(url, { ...options, method: 'GET' }),

    post: <T>(url: string, body?: unknown, options?: RequestOptions) =>
        request<T>(url, { ...options, method: 'POST', body }),

    put: <T>(url: string, body?: unknown, options?: RequestOptions) =>
        request<T>(url, { ...options, method: 'PUT', body }),

    patch: <T>(url: string, body?: unknown, options?: RequestOptions) =>
        request<T>(url, { ...options, method: 'PATCH', body }),

    delete: <T>(url: string, options?: RequestOptions) =>
        request<T>(url, { ...options, method: 'DELETE' }),
};
