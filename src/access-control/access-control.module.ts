import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccessControlService } from './access-control.service';
import { AccessControlController } from './access-control.controller';
import { UserPurchase } from '../user-purchase/entities/user-purchase.entity';
import { AudioLecture } from '../audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from '../study-material/entities/study-material.entity';
import { McqTest } from '../mcq-test/entities/mcq-test.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserPurchase,
      AudioLecture,
      StudyMaterial,
      McqTest,
    ]),
  ],
  controllers: [AccessControlController],
  providers: [AccessControlService],
  exports: [AccessControlService],
})
export class AccessControlModule {}