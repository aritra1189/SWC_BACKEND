import { Account } from 'src/account/entities/account.entity';
import { McqTest } from 'src/mcq-test/entities/mcq-test.entity';
import { TestAnswer } from 'src/test-answer/entities/test-answer.entity';
import { DefaultStatus, AttemptStatus } from 'src/enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
@Entity()
export class TestAttempt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'uuid' })
  mcqTestId: string;

  @Column({ type: 'int', default: 0 })
  totalQuestions: number;

  @Column({ type: 'int', default: 0 })
  totalCorrect: number;

  @Column({ type: 'int', default: 0 })
  totalWrong: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  score: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalMarks: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  obtainedMarks: number;



  @Column({ type: 'timestamp', nullable: true })
  submittedAt?: Date;

  @Column({ type: 'enum', enum: AttemptStatus, default: AttemptStatus.IN_PROGRESS })
  status: AttemptStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Account, { onDelete: 'CASCADE' })
  user: Account;

  @ManyToOne(() => McqTest, { onDelete: 'CASCADE' })
  mcqTest: McqTest;

  @OneToMany(() => TestAnswer, (answer) => answer.testAttempt)
  answers: TestAnswer[];
}