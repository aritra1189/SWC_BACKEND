import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateLevelDto } from './dto/create-level.dto';
import { UpdateLevelDto } from './dto/update-level.dto';
import { Level } from './entities/level.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { DefaultStatusPaginationDto } from 'src/common/dto/default-status-pagination.dto';
import { DefaultStatusDto } from 'src/common/dto/default-status.dto';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { DefaultStatus } from 'src/enum';

@Injectable()
export class LevelService {
  constructor(
    @InjectRepository(Level) private readonly repo: Repository<Level>,
  ) {}

  async create(dto: CreateLevelDto) {
    const result = await this.repo.findOne({
      where: { name: dto.name },
    });
    if (result) {
      throw new ConflictException('This level already exists!');
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll(dto: DefaultStatusPaginationDto) {
    const keyword = dto.keyword || '';
    const [result, total] = await this.repo
      .createQueryBuilder('level')
      .where('level.status = :status', {
        status: dto.status,
      })
      .andWhere(
        new Brackets((qb) => {
          qb.where('level.name LIKE :keyword', {
            keyword: '%' + keyword + '%',
          });
        }),
      )
      .orderBy({ 'level.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findOne(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  async findByUser() {
    const [result, total] = await this.repo
      .createQueryBuilder('level')
      .select([
        'level.id',
        'level.name',
        'level.image',
        'level.status',
        'level.createdAt',
      ])
      .where('level.status = :status', {
        status: DefaultStatus.ACTIVE,
      })
      .orderBy({ 'level.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async update(id: string, dto: UpdateLevelDto) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('Level not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }

  async image(image: string, result: Level) {
    if (result.imagePath) {
      const oldPath = join(__dirname, '..', '..', result.imagePath);
      try {
        await unlink(oldPath);
      } catch (err) {
        console.warn(`Failed to delete old image: ${oldPath}`, err.message);
      }
    }
    const obj = Object.assign(result, {
      image: process.env.SWC_CDN_LINK + image,
      imagePath: image,
    });
    return this.repo.save(obj);
  }

  async status(id: string, dto: DefaultStatusDto) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('Level not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }
}
