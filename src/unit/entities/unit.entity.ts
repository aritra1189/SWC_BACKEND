import { Subject } from 'src/subject/entities/subject.entity';
import { DefaultStatus } from 'src/enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { VideoLecture } from 'src/video-lecture/entities/video-lecture.entity';
import { AudioLecture } from 'src/audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from 'src/study-material/entities/study-material.entity';
import { McqTest } from 'src/mcq-test/entities/mcq-test.entity';

@Entity()
export class Unit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  imgUrl: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  imgPath: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  pdfUrl: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  pdfPath: string;

  @Column({ type: 'uuid' })
  subjectId: string;

  @Column({ type: 'uuid', nullable: true })
  courseId: string;

  @Column({ type: 'enum', enum: DefaultStatus, default: DefaultStatus.PENDING })
  status: DefaultStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Subject, (subject) => subject.units, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  subject: Subject;

  @OneToMany(() => VideoLecture, (videoLecture) => videoLecture.unit)
  videoLectures: VideoLecture[];

  @OneToMany(() => AudioLecture, (audioLecture) => audioLecture.unit)
  audioLectures: AudioLecture[];

  @OneToMany(() => StudyMaterial, (studyMaterial) => studyMaterial.unit)
  studyMaterials: StudyMaterial[];

  @OneToMany(() => McqTest, (mcqTest) => mcqTest.unit)
  mcqTests: McqTest[];
}