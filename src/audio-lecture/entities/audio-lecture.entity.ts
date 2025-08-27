import { Unit } from 'src/unit/entities/unit.entity';
import { DefaultStatus, AccessTypes } from 'src/enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class AudioLecture {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  audioUrl: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  audioPath: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  thumbnailUrl: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  thumbnailPath: string;


  @Column({ type: 'uuid' })
  subjectId: string;

  @Column({ type: 'uuid' })
  unitId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number;

  @Column({ type: 'int', default: 0 })
  duration: number;

  @Column({ type: 'enum', enum: AccessTypes, default: AccessTypes.FREE })
  accessTypes: AccessTypes;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Unit, (unit) => unit.audioLectures, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  unit: Unit;
}