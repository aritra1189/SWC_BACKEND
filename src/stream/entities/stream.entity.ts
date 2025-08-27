import { DefaultStatus } from 'src/enum';
import { GradeStream } from 'src/grade-stream/entities/grade-stream.entity';
import { Grade } from 'src/grade/entities/grade.entity';
import { StreamSem } from 'src/stream-sem/entities/stream-sem.entity';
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
export class Stream {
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

  @OneToMany(() => GradeStream, (gradeStream) => gradeStream.stream)
  gradeStream: GradeStream[];

  @OneToMany(() => StreamSem, (streamSem) => streamSem.stream)
  streamSem: StreamSem[];

  @OneToMany(() => Subject, (subject) => subject.stream)
  subject: Subject[];
}
