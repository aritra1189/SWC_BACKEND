import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TestAnswer } from './entities/test-answer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TestAnswer])],
  exports: [TypeOrmModule],
})
export class TestAnswerModule {}