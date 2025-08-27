import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateGradeDto, GradePaginationDto } from './dto/create-grade.dto';
import { UpdateGradeDto } from './dto/update-grade.dto';
import { Grade } from './entities/grade.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { DefaultStatus } from 'src/enum';
import { DefaultStatusDto } from 'src/common/dto/default-status.dto';

@Injectable()
export class GradeService {
  constructor(
    @InjectRepository(Grade) private readonly repo: Repository<Grade>,
  ) {}

  async create(dto: CreateGradeDto) {
    const result = await this.repo.findOne({
      where: { name: dto.name },
    });
    if (result) {
      throw new ConflictException('This grade already exists!');
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll(dto: GradePaginationDto) {
    const keyword = dto.keyword || '';
    const query = await this.repo
      .createQueryBuilder('grade')
      .where('grade.status = :status', {
        status: dto.status,
      });
    if (keyword.length > 0) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('grade.name LIKE :keyword', {
            keyword: '%' + keyword + '%',
          });
        }),
      );
    }
    const [result, total] = await query
      .orderBy({ 'grade.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(boardId: string) {
    const [result, total] = await this.repo
      .createQueryBuilder('grade')
      .select(['grade.id', 'grade.name', 'grade.status', 'grade.createdAt'])
      .where('grade.status = :status', {
        status: DefaultStatus.ACTIVE,
      })
      .orderBy({ 'grade.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async update(id: string, dto: UpdateGradeDto) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('Grade not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }

  async status(id: string, dto: DefaultStatusDto) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('Grade not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }
}
