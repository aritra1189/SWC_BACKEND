import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { TestAttemptService } from './test-attempt.service';
import { TestAttemptController } from './test-attempt.controller';
import { TestAttempt } from './entities/test-attempt.entity';
import { TestAnswer } from 'src/test-answer/entities/test-answer.entity';

import { Question } from 'src/question/entities/question.entity';
import { QuestionOption } from 'src/question-option/entities/question-option.entity';
import { McqTest } from 'src/mcq-test/entities/mcq-test.entity';
import { AccessControlModule } from 'src/access-control/access-control.module';
import { AudioLecture } from 'src/audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from 'src/study-material/entities/study-material.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([TestAttempt, TestAnswer, Question, QuestionOption, McqTest, AudioLecture, StudyMaterial]),
    AccessControlModule,
    ScheduleModule.forRoot()
  ],
  controllers: [TestAttemptController],
  providers: [TestAttemptService],
  exports: [TestAttemptService],
})
export class TestAttemptModule {}