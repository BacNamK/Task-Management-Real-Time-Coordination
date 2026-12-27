import { Request } from 'express';

export type AuthUserRecord = {
  id: string;
  uuid: string;
  name: string;
  email: string;
  avatar: string | null;
  roleUsers: { role: { roleName: string } }[];
};

export type AuthUserResponse = {
  uuid: string;
  name: string;
  image: string | null;
  role: string | undefined;
};

export type RequestCustom = Request & {
  user: {
    id: bigint;
    name: string;
    uuid: string;
    roleUsers: { role: { roleName: string } }[];
  };
};
