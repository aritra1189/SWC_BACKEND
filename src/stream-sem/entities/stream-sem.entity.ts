import { Semester } from 'src/semester/entities/semester.entity';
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
export class StreamSem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  streamId: string;
  
  @Column({ type: 'uuid', nullable: true })
  semesterId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Stream, (stream) => stream.streamSem, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  stream: Stream[];

  @ManyToOne(() => Semester, (semester) => semester.streamSem, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  semester: Semester[];
}
