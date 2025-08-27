import { DegreeUniversity } from 'src/degree-university/entities/degree-university.entity';
import { DefaultStatus } from 'src/enum';
import { LevelDegree } from 'src/level-degree/entities/level-degree.entity';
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
export class Degree {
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

  @OneToMany(() => LevelDegree, (levelDegree) => levelDegree.degree)
  levelDegree: LevelDegree[];

  @OneToMany(
    () => DegreeUniversity,
    (degreeUniversity) => degreeUniversity.degree,
  )
  degreeUniversity: DegreeUniversity[];

  @OneToMany(() => Subject, (subject) => subject.degree)
  subject: Subject[];
}
