import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CourseContent } from './entities/course-content.entity';
import { Course } from '../course/entities/course.entity';
import { VideoLecture } from '../video-lecture/entities/video-lecture.entity';
import { AudioLecture } from '../audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from '../study-material/entities/study-material.entity';
import { McqTest } from '../mcq-test/entities/mcq-test.entity';

export interface CreateCourseContentDto {
  courseId: string;
  videoLectureId?: string;
  audioLectureId?: string;
  studyMaterialId?: string;
  mcqTestId?: string;
}

@Injectable()
export class CourseContentService {
  constructor(
    @InjectRepository(CourseContent)
    private courseContentRepository: Repository<CourseContent>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(VideoLecture)
    private videoLectureRepository: Repository<VideoLecture>,
    @InjectRepository(AudioLecture)
    private audioLectureRepository: Repository<AudioLecture>,
    @InjectRepository(StudyMaterial)
    private studyMaterialRepository: Repository<StudyMaterial>,
    @InjectRepository(McqTest)
    private mcqTestRepository: Repository<McqTest>,
  ) {}

  async create(createCourseContentDto: CreateCourseContentDto): Promise<CourseContent> {
    const { courseId, videoLectureId, audioLectureId, studyMaterialId, mcqTestId } = createCourseContentDto;

    // Verify course exists
    const course = await this.courseRepository.findOne({ where: { id: courseId } });
    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Verify content items exist
    if (videoLectureId) {
      const videoLecture = await this.videoLectureRepository.findOne({ where: { id: videoLectureId } });
      if (!videoLecture) {
        throw new NotFoundException('Video lecture not found');
      }
    }

    if (audioLectureId) {
      const audioLecture = await this.audioLectureRepository.findOne({ where: { id: audioLectureId } });
      if (!audioLecture) {
        throw new NotFoundException('Audio lecture not found');
      }
    }

    if (studyMaterialId) {
      const studyMaterial = await this.studyMaterialRepository.findOne({ where: { id: studyMaterialId } });
      if (!studyMaterial) {
        throw new NotFoundException('Study material not found');
      }
    }

    if (mcqTestId) {
      const mcqTest = await this.mcqTestRepository.findOne({ where: { id: mcqTestId } });
      if (!mcqTest) {
        throw new NotFoundException('MCQ test not found');
      }
    }

    const courseContent = this.courseContentRepository.create(createCourseContentDto);
    return await this.courseContentRepository.save(courseContent);
  }

  async findByCourseId(courseId: string): Promise<CourseContent[]> {
    return await this.courseContentRepository.find({
      where: { courseId },
      relations: [
        'course',
        'videoLecture',
        'audioLecture',
        'studyMaterial',
        'mcqTest'
      ],
      order: { createdAt: 'ASC' }
    });
  }

  async findOne(id: string): Promise<CourseContent> {
    const courseContent = await this.courseContentRepository.findOne({
      where: { id },
      relations: [
        'course',
        'videoLecture',
        'audioLecture',
        'studyMaterial',
        'mcqTest'
      ]
    });

    if (!courseContent) {
      throw new NotFoundException('Course content not found');
    }

    return courseContent;
  }

  async remove(id: string): Promise<void> {
    const courseContent = await this.findOne(id);
    await this.courseContentRepository.remove(courseContent);
  }

  async addVideoToCourse(courseId: string, videoLectureId: string): Promise<CourseContent> {
    return await this.create({ courseId, videoLectureId });
  }

  async addAudioToCourse(courseId: string, audioLectureId: string): Promise<CourseContent> {
    return await this.create({ courseId, audioLectureId });
  }

  async addStudyMaterialToCourse(courseId: string, studyMaterialId: string): Promise<CourseContent> {
    return await this.create({ courseId, studyMaterialId });
  }

  async addMcqTestToCourse(courseId: string, mcqTestId: string): Promise<CourseContent> {
    return await this.create({ courseId, mcqTestId });
  }
}