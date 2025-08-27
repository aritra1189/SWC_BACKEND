import { Degree } from 'src/degree/entities/degree.entity';
import { Grade } from 'src/grade/entities/grade.entity';
import { Semester } from 'src/semester/entities/semester.entity';
import { Stream } from 'src/stream/entities/stream.entity';
import { SubjectMaster } from 'src/subject-master/entities/subject-master.entity';
import { Unit } from 'src/unit/entities/unit.entity';
import { University } from 'src/university/entities/university.entity';
import { Exam } from 'src/exam/entities/exam.entity';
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

@Entity()
export class Subject {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  gradeId: string;

  @Column({ type: 'uuid', nullable: true })
  streamId: string;

  @Column({ type: 'uuid', nullable: true })
  semesterId: string;

  @Column({ type: 'uuid', nullable: true })
  degreeId: string;

  @Column({ type: 'uuid', nullable: true })
  universityId: string;

  @Column({ type: 'uuid', nullable: true })
  subMasterId: string;

  @Column({ type: 'uuid', nullable: true })
  examId: string;

  @Column({ type: 'uuid', nullable: true })
  examTypeId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Grade, (grade) => grade.subject, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  grade: Grade[];

  @ManyToOne(() => Stream, (stream) => stream.subject, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  stream: Stream[];

  @ManyToOne(() => Semester, (semester) => semester.subject, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  semester: Semester[];

  @ManyToOne(() => Degree, (degree) => degree.subject, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  degree: Degree[];

  @ManyToOne(() => University, (university) => university.subject, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  university: University[];

  @ManyToOne(() => SubjectMaster, (subjectMaster) => subjectMaster.subject, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  subMaster: SubjectMaster[];

  @ManyToOne(() => Exam, (exam) => exam.subjects, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  exam: Exam;

  @ManyToOne(() => ExamType, (examType) => examType.subjects, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  examType: ExamType;

  @OneToMany(() => Unit, (unit) => unit.subject)
  units: Unit;
}
