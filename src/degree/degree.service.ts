import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateDegreeDto, DegreePaginationDto } from './dto/create-degree.dto';
import { UpdateDegreeDto } from './dto/update-degree.dto';
import { Degree } from './entities/degree.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { DefaultStatus } from 'src/enum';
import { DefaultStatusDto } from 'src/common/dto/default-status.dto';

@Injectable()
export class DegreeService {
  constructor(
    @InjectRepository(Degree) private readonly repo: Repository<Degree>,
  ) {}

  async create(dto: CreateDegreeDto) {
    const result = await this.repo.findOne({
      where: { name: dto.name },
    });
    if (result) {
      throw new ConflictException(
        'This degree already exists with this level!',
      );
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll(dto: DegreePaginationDto) {
    const keyword = dto.keyword || '';
    const query = await this.repo
      .createQueryBuilder('degree')
      .where('degree.status = :status', {
        status: dto.status,
      });
    if (keyword.length > 0) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('degree.name LIKE :keyword', {
            keyword: '%' + keyword + '%',
          });
        }),
      );
    }
    const [result, total] = await query
      .orderBy({ 'degree.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findOne(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  async findByUser(levelId: string) {
    const [result, total] = await this.repo
      .createQueryBuilder('degree')
      .select([
        'degree.id',
        'degree.name',
        'degree.status',
        'degree.createdAt',
      ])
      .where('degree.status = :status', {
        status: DefaultStatus.ACTIVE,
      })
      .orderBy({ 'degree.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async update(id: string, dto: UpdateDegreeDto) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('Degree not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }

  async status(id: string, dto: DefaultStatusDto) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Degree not found!');
    }
    Object.assign(result, dto);
    return this.repo.save(result);
  }
}
