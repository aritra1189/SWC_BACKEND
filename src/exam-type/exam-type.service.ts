import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateExamTypeDto,
  ExamTypePaginationDto,
} from './dto/create-exam-type.dto';
import { UpdateExamTypeDto } from './dto/update-exam-type.dto';
import { ExamType } from './entities/exam-type.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { DefaultStatus } from 'src/enum';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { DefaultStatusDto } from 'src/common/dto/default-status.dto';

@Injectable()
export class ExamTypeService {
  constructor(
    @InjectRepository(ExamType) private readonly repo: Repository<ExamType>,
  ) {}

  async create(dto: CreateExamTypeDto) {
    const result = await this.repo.findOne({
      where: { name: dto.name },
    });
    if (result) {
      throw new ConflictException(
        'This exam type already exists!',
      );
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll(dto: ExamTypePaginationDto) {
    const keyword = dto.keyword || '';
    const query = await this.repo
      .createQueryBuilder('examType')
      .select([
        'examType.id',
        'examType.name',
        'examType.imgUrl',
        'examType.status',
        'examType.createdAt',
      ]);
      if(dto.status) {
        query.andWhere('examType.status = :status', {
          status: dto.status,
        });
      }
    if (keyword.length > 0) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('examType.name LIKE :keyword', {
            keyword: '%' + keyword + '%',
          });
        }),
      );
    }
    const [result, total] = await query
      .orderBy({ 'examType.createdAt': 'DESC' })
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
      .createQueryBuilder('examType')
      .select([
        'examType.id',
        'examType.name',
        'examType.imgUrl',
        'examType.status',
        'examType.createdAt',
      ])
      .where('examType.status = :status', {
        status: DefaultStatus.ACTIVE,
      })
      .orderBy({ 'examType.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async update(id: string, dto: UpdateExamTypeDto) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('Exam type not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }

  async icon(image: string, result: ExamType) {
    if (result.imgPath) {
      const oldPath = join(__dirname, '..', '..', result.imgPath);
      try {
        await unlink(oldPath);
      } catch (err) {
        console.warn(`Failed to delete old image: ${oldPath}`, err.message);
      }
    }
    const obj = Object.assign(result, {
      imgUrl: process.env.SWC_CDN_LINK + image,
      imgPath: image,
    });
    return this.repo.save(obj);
  }

  async status(id: string, dto: DefaultStatusDto) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('Exam type not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }
}