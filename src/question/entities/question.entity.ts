import { McqTest } from 'src/mcq-test/entities/mcq-test.entity';
import { DefaultStatus, QuestionType } from 'src/enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { QuestionOption } from 'src/question-option/entities/question-option.entity';



@Entity()
export class Question {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  questionText: string;

  @Column({ type: 'enum', enum: QuestionType })
  questionType: QuestionType;

  @Column({ type: 'text', nullable: true })
  explanation: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  explanationImage: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 1 })
  marks: number;

  @Column({ type: 'uuid' })
  mcqTestId: string;

  @Column({ type: 'enum', enum: DefaultStatus, default: DefaultStatus.ACTIVE })
  status: DefaultStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => McqTest, (mcqTest) => mcqTest.questions, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  mcqTest: McqTest;

  @OneToMany(() => QuestionOption, (option) => option.question)
  options: QuestionOption[];
}