import { DefaultStatus } from 'src/enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Exam } from 'src/exam/entities/exam.entity';
import { Subject } from 'src/subject/entities/subject.entity';


@Entity()
export class ExamType {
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

  @Column({ type: 'enum', enum: DefaultStatus, default: DefaultStatus.PENDING })
  status: DefaultStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Exam, (exam) => exam.examType)
  exams: Exam[];

  @OneToMany(() => Subject, (subject) => subject.examType)
  subjects: Subject[];
}