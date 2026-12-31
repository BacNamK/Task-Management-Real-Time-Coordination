import { Request } from 'express';

export type AuthUserRecord = {
  id: bigint;
  name: string;
  roleUsers: { role: { roleName: string } }[];
};

export type AuthUserResponse = {
  uuid: string;
  name: string;
  email: string;
  image: string | null;
  role: string | undefined;
};

export type RequestCustom = Request & {
  user: {
    id: bigint;
    name: string;
    roleUsers: { role: { roleName: string } }[];
  };
};
