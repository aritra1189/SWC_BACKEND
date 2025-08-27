import { DegreeUniversity } from 'src/degree-university/entities/degree-university.entity';
import { Degree } from 'src/degree/entities/degree.entity';
import { DefaultStatus } from 'src/enum';
import { Subject } from 'src/subject/entities/subject.entity';
import { UniSem } from 'src/uni-sem/entities/uni-sem.entity';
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
export class University {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  icon: string;

  @Column({ type: 'text', nullable: true })
  iconPath: string;

  @Column({ type: 'enum', enum: DefaultStatus, default: DefaultStatus.PENDING })
  status: DefaultStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(
    () => DegreeUniversity,
    (degreeUniversity) => degreeUniversity.university,
  )
  degreeUniversity: DegreeUniversity[];

  @OneToMany(() => UniSem, (uniSem) => uniSem.university)
  uniSem: UniSem[];

  @OneToMany(() => Subject, (subject) => subject.university)
  subject: Subject[];
}
