import { Injectable } from '@nestjs/common';
import { ProjectMembersRepository } from './project_members.repository.js';
import { serializeBigInt } from '../../common/utils/bigint.util.js';

@Injectable()
export class ProjectMemberService {
  constructor(
    private readonly projectMembersRepository: ProjectMembersRepository,
  ) {}

  async createOwnerMembership(projectId: bigint, userId: bigint) {
    return this.projectMembersRepository.createOwnerMembership(
      projectId,
      userId,
    );
  }

  async findManyByMember(userId: string) {
    const memberships =
      await this.projectMembersRepository.findManyByMember(userId);
    return serializeBigInt(
      memberships.map((membership) => {
        const owner = membership.project.members[0]?.user;
        return {
          project: {
            uuid: membership.project.uuid,
            name: membership.project.name,
            createdAt: membership.project.createdAt,
            description: membership.project.description,
            _count: membership.project._count,
          },
          owner: {
            name: owner?.name ?? null,
            avatar: owner?.avatar ?? null,
          },
          role: membership.role,
        };
      }),
    );
  }

  async findMemberProjectUuids(userId: string) {
    return this.projectMembersRepository.findMemberProjectUuids(userId);
  }

  async findMembers(projectUuid: string) {
    return this.projectMembersRepository.findMembers(projectUuid);
  }

  async findCandidate(projectUuid: string, userName: string) {
    return this.projectMembersRepository.findCandidate(projectUuid, userName);
  }

  async createInvitation(projectUuid: string, userId: string, actorId: string) {
    return this.projectMembersRepository.createInvitation(
      projectUuid,
      userId,
      actorId,
    );
  }
}
