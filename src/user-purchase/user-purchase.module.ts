import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserPurchaseService } from './user-purchase.service';
import { UserPurchaseController } from './user-purchase.controller';
import { UserPurchase } from './entities/user-purchase.entity';
import { Course } from '../course/entities/course.entity';
import { AudioLecture } from '../audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from '../study-material/entities/study-material.entity';
import { McqTest } from '../mcq-test/entities/mcq-test.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserPurchase, Course, AudioLecture, StudyMaterial, McqTest])],
  controllers: [UserPurchaseController],
  providers: [UserPurchaseService],
  exports: [UserPurchaseService, TypeOrmModule],
})
export class UserPurchaseModule {}