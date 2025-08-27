import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExamTypeService } from './exam-type.service';
import { ExamTypeController } from './exam-type.controller';
import { ExamType } from './entities/exam-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ExamType])],
  controllers: [ExamTypeController],
  providers: [ExamTypeService],
  exports: [ExamTypeService],
})
export class ExamTypeModule {}