import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudyMaterialService } from './study-material.service';
import { StudyMaterialController } from './study-material.controller';
import { StudyMaterial } from './entities/study-material.entity';
import { VideoLecture } from 'src/video-lecture/entities/video-lecture.entity';
import { AudioLecture } from 'src/audio-lecture/entities/audio-lecture.entity';
import { McqTest } from 'src/mcq-test/entities/mcq-test.entity';
import { Unit } from 'src/unit/entities/unit.entity';
import { Subject } from 'src/subject/entities/subject.entity';
import { PaymentModule } from 'src/payment/payment.module';
import { ContentAccessGuard } from 'src/auth/guards/content-access.guard';
import { AccessControlModule } from 'src/access-control/access-control.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([StudyMaterial, VideoLecture, AudioLecture, McqTest, Unit, Subject]),
    PaymentModule,
    AccessControlModule,
  ],
  controllers: [StudyMaterialController],
  providers: [StudyMaterialService, ContentAccessGuard],
  exports: [StudyMaterialService],
})
export class StudyMaterialModule {}