import { Injectable } from '@nestjs/common';
import { prisma } from '../../infrastructure/database/prisma.client.js';
import { serializeBigInt } from '../../common/utils/bigint.util.js';

@Injectable()
export class CycleRepository {
  constructor() {}

  async create(boardId: bigint) {
    const cycle = await prisma.cycle.create({
      data: {
        title: 'Default',
        position: 0,
        boardId: boardId,
      },
    });
    return serializeBigInt(cycle);
  }

  async updateColumns(id: any, rawdData: any) {
    const cycle = await prisma.cycle.update({
      where: { id: id },
      data: {
        title: rawdData.nameCycle,
        position: rawdData.position,
        status: rawdData.status,
        startDate: rawdData.startDate,
        endDate: rawdData.endDate,
      },
    });
    return serializeBigInt(cycle);
  }

  async delete(id: any) {
    await prisma.cycle.delete({
      where: { id: id },
    });
  }
}
