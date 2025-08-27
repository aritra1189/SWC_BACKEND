import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBoardGradeDto } from './dto/create-board-grade.dto';
import { UpdateBoardGradeDto } from './dto/update-board-grade.dto';
import { BoardGrade } from './entities/board-grade.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DefaultStatus } from 'src/enum';

@Injectable()
export class BoardGradeService {
  constructor(
    @InjectRepository(BoardGrade) private readonly repo: Repository<BoardGrade>,
  ) {}

  async create(dto: CreateBoardGradeDto) {
    const result = await this.repo.findOne({
      where: { boardId: dto.boardId, gradeId: dto.gradeId },
    });
    if (result) {
      throw new ConflictException('This Board & Grade already connected!');
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll() {
    const [result, total] = await this.repo
      .createQueryBuilder('boardGrade')
      .leftJoinAndSelect('boardGrade.board', 'board')
      .leftJoinAndSelect('boardGrade.grade', 'grade')
      .select([
        'boardGrade.id',
        'boardGrade.createdAt',

        'board.id',
        'board.name',
        'board.icon',
        'board.status',

        'grade.id',
        'grade.name',
        'grade.status',
      ])
      .orderBy({ 'boardGrade.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(boardId: string) {
    const result = await this.repo
      .createQueryBuilder('boardGrade')
      .leftJoinAndSelect('boardGrade.board', 'board')
      .leftJoinAndSelect('boardGrade.grade', 'grade')
      .select([
        'boardGrade.id',
        'boardGrade.createdAt',

        'board.id',
        'board.name',

        'grade.id',
        'grade.name',
        'grade.status',
      ])
      .where('board.id = :id AND grade.status = :status', {
        id: boardId,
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
