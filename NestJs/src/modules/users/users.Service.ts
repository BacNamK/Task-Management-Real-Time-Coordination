import { Injectable } from '@nestjs/common';
import { UsersRepository } from './users.Repository.js';
import { ProjectService } from '../projects/project.Service.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly Repository: UsersRepository,
    private readonly ProjectService: ProjectService,
  ) {}

  async getByField(value: string) {
    if (value.includes('@')) {
      return await this.Repository.findAuthUserByEmail(value);
    }
    return await this.Repository.findByName(value);
  }

  async ensureAuthUser(
    name: string,
    email: string,
    avatar: string | null,
    provider: string,
    providerAccountId: string,
  ) {
    const user = await this.Repository.ensureAuthUser(
      name,
      email,
      avatar,
      provider,
      providerAccountId,
    );
    if (!user) {
      throw new Error('Failed to ensure authenticated user');
    }
    await this.ProjectService.createSpecialProject(
      `Special Project ${name}`,
      user.id,
    );
    return user;
  }
}
