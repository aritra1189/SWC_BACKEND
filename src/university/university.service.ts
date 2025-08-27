import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateUniversityDto,
  UniversityPaginationDto,
} from './dto/create-university.dto';
import { UpdateUniversityDto } from './dto/update-university.dto';
import { University } from './entities/university.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { DefaultStatus } from 'src/enum';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { DefaultStatusDto } from 'src/common/dto/default-status.dto';

@Injectable()
export class UniversityService {
  constructor(
    @InjectRepository(University) private readonly repo: Repository<University>,
  ) {}

  async create(dto: CreateUniversityDto) {
    const result = await this.repo.findOne({
      where: { name: dto.name },
    });
    if (result) {
      throw new ConflictException(
        'This Univeristy already exists!',
      );
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll(dto: UniversityPaginationDto) {
    const keyword = dto.keyword || '';
    const query = await this.repo
      .createQueryBuilder('university')
      .where('university.status = :status', {
        status: dto.status,
      });
    if (keyword.length > 0) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('university.name LIKE :keyword', {
            keyword: '%' + keyword + '%',
          });
        }),
      );
    }
    const [result, total] = await query
      .orderBy({ 'university.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findOne(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  async findByUser(degreeId: string) {
    const [result, total] = await this.repo
      .createQueryBuilder('university')
      .select([
        'university.id',
        'university.name',
        'university.icon',
        'university.status',
        'university.createdAt',
      ])
      .where('university.status = :status', {
        status: DefaultStatus.ACTIVE,
      })
      .orderBy({ 'university.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async update(id: string, dto: UpdateUniversityDto) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('University not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }

  async icon(image: string, result: University) {
    if (result.iconPath) {
      const oldPath = join(__dirname, '..', '..', result.iconPath);
      try {
        await unlink(oldPath);
      } catch (err) {
        console.warn(`Failed to delete old image: ${oldPath}`, err.message);
      }
    }
    const obj = Object.assign(result, {
      icon: process.env.SWC_CDN_LINK + image,
      iconPath: image,
    });
    return this.repo.save(obj);
  }

  async status(id: string, dto: DefaultStatusDto) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('University not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }
}
