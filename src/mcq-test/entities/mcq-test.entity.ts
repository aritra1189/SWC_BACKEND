import { Unit } from 'src/unit/entities/unit.entity';
import { DefaultStatus, AccessTypes } from 'src/enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Question } from 'src/question/entities/question.entity';
import { TestAttempt } from 'src/test-attempt/entities/test-attempt.entity';

@Entity()
export class McqTest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  thumbnailUrl: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  thumbnailPath: string;


  @Column({ type: 'int', default: 0 })
  timeLimit: number;

  @Column({ type: 'uuid' })
  subjectId: string;

  @Column({ type: 'uuid' })
  unitId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number;

  @Column({ type: 'enum', enum: AccessTypes, default: AccessTypes.FREE })
  accessTypes: AccessTypes;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Unit, (unit) => unit.mcqTests, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  unit: Unit;

  @OneToMany(() => Question, (question) => question.mcqTest)
  questions: Question[];

  @OneToMany(() => TestAttempt, (attempt) => attempt.mcqTest)
  testAttempts: TestAttempt[];
}