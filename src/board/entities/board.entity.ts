import { BoardGrade } from 'src/board-grade/entities/board-grade.entity';
import { DefaultStatus } from 'src/enum';
import { Grade } from 'src/grade/entities/grade.entity';
import { LevelBoard } from 'src/level-board/entities/level-board.entity';
import { Level } from 'src/level/entities/level.entity';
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
export class Board {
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

  @OneToMany(() => LevelBoard, (levelBoard) => levelBoard.board)
  levelBoard: LevelBoard[];

  @OneToMany(() => BoardGrade, (boardGrade) => boardGrade.board)
  boardGrade: BoardGrade[];
}
