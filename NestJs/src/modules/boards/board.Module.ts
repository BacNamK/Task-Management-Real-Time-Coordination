import { Module } from '@nestjs/common';
import { BoardRepository } from './board.Repository.js';
import { BoardController } from './board.Controller.js';
import { BoardService } from './board.Service.js';
import { CycleRepository } from '../cycles/cycle.Repository.js';
import { ProjectRepository } from '../projects/project.Repository.js';
import { UsersRepository } from '../users/users.Repository.js';

@Module({
  controllers: [BoardController],
  providers: [
    BoardService,
    BoardRepository,
    CycleRepository,
    ProjectRepository,
    UsersRepository,
  ],
})
export class BoardModule {}
