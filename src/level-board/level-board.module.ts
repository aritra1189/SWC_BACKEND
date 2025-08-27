import { Module } from '@nestjs/common';
import { LevelBoardService } from './level-board.service';
import { LevelBoardController } from './level-board.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LevelBoard } from './entities/level-board.entity';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([LevelBoard]), AuthModule],
  controllers: [LevelBoardController],
  providers: [LevelBoardService],
})
export class LevelBoardModule {}
