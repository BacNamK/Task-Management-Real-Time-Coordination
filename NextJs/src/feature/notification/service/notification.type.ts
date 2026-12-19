export type NotificationData = {
    actorId: string;
    sender?: { name: string | null; avatar: string | null };
    createdAt: string;
    expiredAt?: string | null;
    status?: string | null;
    entityId: string | null;
    entityType: string | null;
    id: string;
    actionrequest: {
        id: string | null;
        metadata: string | null;
        expiredAt: string | null;
        status: string | null;
    };
    message: string | null;
    metadata: {
        path: string | null;
        target: string;
    };
    title: string;
    type: string;
};
export type NotificationInboxItem = NotificationData & {
    isRead: boolean;
    readAt: string | null;
};
