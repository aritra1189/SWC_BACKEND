import { Degree } from 'src/degree/entities/degree.entity';
import { University } from 'src/university/entities/university.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class DegreeUniversity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  degreeId: string;

  @Column({ type: 'uuid', nullable: true })
  universityId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Degree, (degree) => degree.degreeUniversity, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  degree: Degree[];

  @ManyToOne(() => University, (university) => university.degreeUniversity, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  university: University[];
}
