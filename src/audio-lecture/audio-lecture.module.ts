import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AudioLectureService } from './audio-lecture.service';
import { AudioLectureController } from './audio-lecture.controller';
import { AudioLecture } from './entities/audio-lecture.entity';
import { VideoLecture } from 'src/video-lecture/entities/video-lecture.entity';
import { StudyMaterial } from 'src/study-material/entities/study-material.entity';
import { McqTest } from 'src/mcq-test/entities/mcq-test.entity';
import { Unit } from 'src/unit/entities/unit.entity';
import { Subject } from 'src/subject/entities/subject.entity';
import { PaymentModule } from 'src/payment/payment.module';
import { ContentAccessGuard } from 'src/auth/guards/content-access.guard';
import { AccessControlModule } from 'src/access-control/access-control.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AudioLecture, VideoLecture, StudyMaterial, McqTest, Unit, Subject]),
    PaymentModule,
    AccessControlModule,
  ],
  controllers: [AudioLectureController],
  providers: [AudioLectureService, ContentAccessGuard],
  exports: [AudioLectureService],
})
export class AudioLectureModule {}