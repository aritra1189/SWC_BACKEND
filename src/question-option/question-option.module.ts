import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuestionOptionService } from './question-option.service';
import { QuestionOptionController } from './question-option.controller';
import { QuestionOption } from './entities/question-option.entity';

@Module({
  imports: [TypeOrmModule.forFeature([QuestionOption])],
  controllers: [QuestionOptionController],
  providers: [QuestionOptionService],
  exports: [QuestionOptionService],
})
export class QuestionOptionModule {}