import { Question } from 'src/question/entities/question.entity';
import { QuestionOption } from 'src/question-option/entities/question-option.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { TestAttempt } from 'src/test-attempt/entities/test-attempt.entity';

@Entity()
export class TestAnswer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  testAttemptId: string;

  @Column({ type: 'uuid' })
  questionId: string;

  @Column({ type: 'uuid', nullable: true })
  selectedOptionId?: string;



  @Column({ type: 'boolean', default: false })
  isCorrect: boolean;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  marksObtained: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => TestAttempt, (attempt) => attempt.answers, {
    onDelete: 'CASCADE',
  })
  testAttempt: TestAttempt;

  @ManyToOne(() => Question, { onDelete: 'CASCADE' })
  question: Question;

  @ManyToOne(() => QuestionOption, { nullable: true })
  selectedOption?: QuestionOption;
}