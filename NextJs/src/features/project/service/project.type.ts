export interface project {
    uuid: string;
    name: string;
    createdAt: Date;
    description: string | null;
    chatRooms: any;
    _count?: { members: number; boards: number };
}

export interface projectOwner {
    name: string | null;
    image: string | null;
}

export interface projectListItem {
    project: project;
    owner: projectOwner;
}

export interface projectCollections {
    yourOwn: projectListItem[];
    yourMem: projectListItem[];
}

export interface projectMember {
    uuid?: string;
    name?: string | null;
    role?: string | null;
    avatar?: string | null;
    user?: {
        uuid?: string;
        name?: string | null;
        image?: string | null;
    } | null;
}

export type projectMemberSearchResult =
    | { user: { uuid: string; name: string | null; image: string | null }; projectUuid: string }
    | { message: string }
    | string;

export interface projectDetail extends project {
    boards: Array<{
        uuid: string;
        title: string;
        description: string;
        chatRooms: any;
        _count?: { cycle?: number; tasks?: number };
    }>;
    members: projectMember[];
}

export type createprojectDto = Pick<project, 'name'>;
