import { Module } from '@nestjs/common';
import { BoardGradeService } from './board-grade.service';
import { BoardGradeController } from './board-grade.controller';
import { BoardGrade } from './entities/board-grade.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([BoardGrade]), AuthModule],
  controllers: [BoardGradeController],
  providers: [BoardGradeService],
})
export class BoardGradeModule {}
