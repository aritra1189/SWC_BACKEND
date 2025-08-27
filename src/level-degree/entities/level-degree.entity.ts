import { Degree } from 'src/degree/entities/degree.entity';
import { Level } from 'src/level/entities/level.entity';
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class LevelDegree {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  levelId: string;

  @Column({ type: 'uuid', nullable: true })
  degreeId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Level, (level) => level.levelDegree, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  level: Level[];

  @ManyToOne(() => Degree, (degree) => degree.levelDegree, {
    cascade: true,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  degree: Degree[];
}
