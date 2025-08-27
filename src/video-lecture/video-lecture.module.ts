import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VideoLectureService } from './video-lecture.service';
import { VideoLectureController } from './video-lecture.controller';
import { VideoLecture } from './entities/video-lecture.entity';
import { AudioLecture } from 'src/audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from 'src/study-material/entities/study-material.entity';
import { McqTest } from 'src/mcq-test/entities/mcq-test.entity';
import { Unit } from 'src/unit/entities/unit.entity';
import { Subject } from 'src/subject/entities/subject.entity';
import { PaymentModule } from 'src/payment/payment.module';
import { ContentAccessGuard } from 'src/auth/guards/content-access.guard';
import { AccessControlModule } from 'src/access-control/access-control.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([VideoLecture, AudioLecture, StudyMaterial, McqTest, Unit, Subject]),
    PaymentModule,
    AccessControlModule,
  ],
  controllers: [VideoLectureController],
  providers: [VideoLectureService, ContentAccessGuard],
  exports: [VideoLectureService],
})
export class VideoLectureModule {}