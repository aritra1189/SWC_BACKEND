import { DefaultStatus } from 'src/enum';
import { StreamSem } from 'src/stream-sem/entities/stream-sem.entity';
import { Subject } from 'src/subject/entities/subject.entity';
import { UniSem } from 'src/uni-sem/entities/uni-sem.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

@Entity()
export class Semester {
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

  @OneToMany(() => StreamSem, (streamSem) => streamSem.semester)
  streamSem: StreamSem[];

  @OneToMany(() => UniSem, (uniSem) => uniSem.semester)
  uniSem: UniSem[];

  @OneToMany(() => Subject, (subject) => subject.semester)
  subject: Subject[];
}
