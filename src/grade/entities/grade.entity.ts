import { BoardGrade } from 'src/board-grade/entities/board-grade.entity';
import { Board } from 'src/board/entities/board.entity';
import { DefaultStatus } from 'src/enum';
import { GradeStream } from 'src/grade-stream/entities/grade-stream.entity';
import { Stream } from 'src/stream/entities/stream.entity';
import { Subject } from 'src/subject/entities/subject.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';

@Entity()
export class Grade {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  name: string;

  @Column({ type: 'enum', enum: DefaultStatus, default: DefaultStatus.PENDING })
  status: DefaultStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => BoardGrade, (boardGrade) => boardGrade.grade)
  boardGrade: BoardGrade[];

  @OneToMany(() => GradeStream, (gradeStream) => gradeStream.grade)
  gradeStream: GradeStream[];

  @OneToMany(() => Subject, (subject) => subject.grade)
  subject: Subject[];
}
