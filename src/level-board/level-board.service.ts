import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateLevelBoardDto } from './dto/create-level-board.dto';
import { LevelBoard } from './entities/level-board.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DefaultStatus } from 'src/enum';

@Injectable()
export class LevelBoardService {
  constructor(
    @InjectRepository(LevelBoard) private readonly repo: Repository<LevelBoard>,
  ) {}

  async create(dto: CreateLevelBoardDto) {
    const result = await this.repo.findOne({
      where: { levelId: dto.levelId, boardId: dto.boardId },
    });
    if (result) {
      throw new ConflictException('This level & Board already connected!');
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll() {
    const [result, total] = await this.repo
      .createQueryBuilder('levelBoard')
      .leftJoinAndSelect('levelBoard.level', 'level')
      .leftJoinAndSelect('levelBoard.board', 'board')
      .select([
        'levelBoard.id',
        'levelBoard.createdAt',

        'level.id',
        'level.name',
        'level.status',

        'board.id',
        'board.name',
        'board.status',
      ])
      .orderBy({ 'levelBoard.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(levelId: string) {
    const result = await this.repo
      .createQueryBuilder('levelBoard')
      .leftJoinAndSelect('levelBoard.level', 'level')
      .leftJoinAndSelect('levelBoard.board', 'board')
      .select([
        'levelBoard.id',
        'levelBoard.createdAt',

        'level.id',
        'level.name',

        'board.id',
        'board.name',
        'board.icon',
        'board.status',
      ])
      .where('level.id = :id AND board.status = :status', {
        id: levelId,
        status: DefaultStatus.ACTIVE,
      })
      .getMany();
    return { result };
  }

  async remove(id: string) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('Not found!');
    }
    return this.repo.remove(result);
  }
}
