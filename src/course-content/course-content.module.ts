import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CourseContentService } from './course-content.service';
import { CourseContent } from './entities/course-content.entity';
import { Course } from '../course/entities/course.entity';
import { VideoLecture } from '../video-lecture/entities/video-lecture.entity';
import { AudioLecture } from '../audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from '../study-material/entities/study-material.entity';
import { McqTest } from '../mcq-test/entities/mcq-test.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CourseContent,
      Course,
      VideoLecture,
      AudioLecture,
      StudyMaterial,
      McqTest
    ])
  ],
  providers: [CourseContentService],
  exports: [CourseContentService],
})
export class CourseContentModule {}