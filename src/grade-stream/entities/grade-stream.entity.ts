import { Grade } from 'src/grade/entities/grade.entity';
import { Stream } from 'src/stream/entities/stream.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class GradeStream {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  gradeId: string;

  @Column({ type: 'uuid', nullable: true })
  streamId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Grade, (grade) => grade.gradeStream, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  grade: Grade[];

  @ManyToOne(() => Stream, (stream) => stream.gradeStream, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  stream: Stream[];
}
