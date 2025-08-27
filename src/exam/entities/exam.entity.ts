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
import { ExamType } from 'src/exam-type/entities/exam-type.entity';
import { Subject } from 'src/subject/entities/subject.entity';

@Entity()
export class Exam {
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

  @Column({ type: 'uuid' })
  examTypeId: string;

  @Column({ type: 'enum', enum: DefaultStatus, default: DefaultStatus.PENDING })
  status: DefaultStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => ExamType, (examType) => examType.exams, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  examType: ExamType;

  @OneToMany(() => Subject, (subject) => subject.exam)
  subjects: Subject[];
}