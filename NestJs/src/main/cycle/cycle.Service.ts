import { Injectable } from '@nestjs/common';
import { CycleRepository } from './cycle.Repository.js';

@Injectable()
export class CycleService {
  constructor(private readonly cycleRepository: CycleRepository) {}

  async create(boardId: string) {
    if (!boardId) return;
    return await this.cycleRepository.create(BigInt(boardId));
  }
  async update(cycleId: string, columns: any) {
    if (!cycleId) return;
    return await this.cycleRepository.updateColumns(cycleId, columns);
  }
}
