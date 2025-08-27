import { Course } from 'src/course/entities/course.entity';
import { VideoLecture } from '../../video-lecture/entities/video-lecture.entity';
import { AudioLecture } from '../../audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from '../../study-material/entities/study-material.entity';
import { McqTest } from '../../mcq-test/entities/mcq-test.entity';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';

@Entity()
export class CourseContent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  courseId: string;

  @Column({ type: 'uuid', nullable: true })
  videoLectureId: string;

  @Column({ type: 'uuid', nullable: true })
  audioLectureId: string;

  @Column({ type: 'uuid', nullable: true })
  studyMaterialId: string;

  @Column({ type: 'uuid', nullable: true })
  mcqTestId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Course, { onDelete: 'CASCADE' })
  course: Course;

  @ManyToOne(() => VideoLecture, { nullable: true })
  videoLecture: VideoLecture;

  @ManyToOne(() => AudioLecture, { nullable: true })
  audioLecture: AudioLecture;

  @ManyToOne(() => StudyMaterial, { nullable: true })
  studyMaterial: StudyMaterial;

  @ManyToOne(() => McqTest, { nullable: true })
  mcqTest: McqTest;
}