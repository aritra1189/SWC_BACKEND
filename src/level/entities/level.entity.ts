import { Board } from 'src/board/entities/board.entity';
import { Degree } from 'src/degree/entities/degree.entity';
import { DefaultStatus } from 'src/enum';
import { LevelBoard } from 'src/level-board/entities/level-board.entity';
import { LevelDegree } from 'src/level-degree/entities/level-degree.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Level {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  image: string;

  @Column({ type: 'text', nullable: true })
  imagePath: string;

  @Column({ type: 'enum', enum: DefaultStatus, default: DefaultStatus.PENDING })
  status: DefaultStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => LevelBoard, (levelBoard) => levelBoard.level)
  levelBoard: LevelBoard[];

  @OneToMany(() => LevelDegree, (levelDegree) => levelDegree.level)
  levelDegree: LevelDegree[];
}
