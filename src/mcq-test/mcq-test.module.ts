import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { McqTestService } from './mcq-test.service';
import { McqTestController } from './mcq-test.controller';
import { McqTest } from './entities/mcq-test.entity';
import { Unit } from 'src/unit/entities/unit.entity';
import { Subject } from 'src/subject/entities/subject.entity';
import { VideoLecture } from 'src/video-lecture/entities/video-lecture.entity';
import { AudioLecture } from 'src/audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from 'src/study-material/entities/study-material.entity';
import { PaymentModule } from 'src/payment/payment.module';
import { ContentAccessGuard } from 'src/auth/guards/content-access.guard';
import { AccessControlModule } from 'src/access-control/access-control.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([McqTest, Unit, Subject, VideoLecture, AudioLecture, StudyMaterial]),
    PaymentModule,
    AccessControlModule,
  ],
  controllers: [McqTestController],
  providers: [McqTestService, ContentAccessGuard],
  exports: [McqTestService],
})
export class McqTestModule {}