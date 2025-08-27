import { Semester } from 'src/semester/entities/semester.entity';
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
export class UniSem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  universityId: string;

  @Column({ type: 'uuid', nullable: true })
  semesterId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => University, (university) => university.uniSem, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  university: University[];

  @ManyToOne(() => Semester, (semester) => semester.uniSem, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  semester: Semester[];
}
