export interface UserType {
    id: string;
    name: string;
    email: string;
    avatar: string | null;
    role?: string;
}

export interface AuthUserType {
    uuid: string;
    name: string;
    email: string;
    image: string | null;
    role?: string;
}
