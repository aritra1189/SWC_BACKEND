import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CourseService } from './course.service';
import { CourseController } from './course.controller';
import { Course } from './entities/course.entity';
import { Unit } from '../unit/entities/unit.entity';
import { UserPurchase } from '../user-purchase/entities/user-purchase.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Course, Unit, UserPurchase])],
  controllers: [CourseController],
  providers: [CourseService],
  exports: [CourseService],
})
export class CourseModule {}