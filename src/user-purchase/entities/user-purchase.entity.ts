import { Account } from 'src/account/entities/account.entity';

import { Course } from 'src/course/entities/course.entity';
import { AudioLecture } from 'src/audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from 'src/study-material/entities/study-material.entity';
import { McqTest } from 'src/mcq-test/entities/mcq-test.entity';
import { PaymentStatus, PurchaseType, DefaultStatus } from 'src/enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';



@Entity()
export class UserPurchase {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  accountId: string;

  @Column({ type: 'enum', enum: PurchaseType })
  purchaseType: PurchaseType;



  @Column({ type: 'uuid', nullable: true })
  courseId: string;

  @Column({ type: 'uuid', nullable: true })
  audioLectureId: string;

  @Column({ type: 'uuid', nullable: true })
  studyMaterialId: string;

  @Column({ type: 'uuid', nullable: true })
  mcqTestId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  transactionId: string;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDING })
  paymentStatus: PaymentStatus;

  @Column({ type: 'enum', enum: DefaultStatus, default: DefaultStatus.ACTIVE })
  status: DefaultStatus;



  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Account, { cascade: true, onDelete: 'CASCADE' })
  user: Account;



  @ManyToOne(() => Course, { nullable: true })
  course: Course;

  @ManyToOne(() => AudioLecture, { nullable: true })
  audioLecture: AudioLecture;

  @ManyToOne(() => StudyMaterial, { nullable: true })
  studyMaterial: StudyMaterial;

  @ManyToOne(() => McqTest, { nullable: true })
  mcqTest: McqTest;
}