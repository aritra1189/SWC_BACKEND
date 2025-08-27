import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateExamDto,
  ExamPaginationDto,
  UpdateExamDto,
} from './dto/create-exam.dto';

import { Exam } from './entities/exam.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { DefaultStatus } from 'src/enum';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { DefaultStatusDto } from 'src/common/dto/default-status.dto';

@Injectable()
export class ExamService {
  constructor(
    @InjectRepository(Exam) private readonly repo: Repository<Exam>,
  ) { }

  async create(dto: CreateExamDto) {
    const result = await this.repo.findOne({
      where: { name: dto.name, examTypeId: dto.examTypeId },
    });
    if (result) {
      throw new ConflictException(
        'This exam already exists!',
      );
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll(dto: ExamPaginationDto) {
    const keyword = dto.keyword || '';
    const query = await this.repo
      .createQueryBuilder('exam')
      .leftJoinAndSelect('exam.examType', 'examType')
      .select([
        'exam.id',
        'exam.name',
        'exam.imgUrl',
        'exam.status',
        'exam.createdAt',

        'examType.name',
        'examType.id',
        'examType.status',
      ]);
    if (dto.status) {
      query.andWhere('exam.status = :status', {
        status: dto.status,
      });
    }
    if (keyword.length > 0) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('exam.name LIKE :keyword', {
            keyword: '%' + keyword + '%',
          });
        }),
      );
    }
    const [result, total] = await query
      .orderBy({ 'exam.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findOne(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  async findByUser(examTypeId: string) {
    const [result, total] = await this.repo
      .createQueryBuilder('exam')
      .leftJoinAndSelect('exam.examType', 'examType')
      .select([
        'exam.id',
        'exam.name',
        'exam.imgUrl',
        'exam.status',
        'exam.createdAt',

        'examType.id',
        'examType.name',
        'examType.status',
      ])
      .where('exam.status = :status AND exam.examTypeId = :examTypeId', {
        status: DefaultStatus.ACTIVE,
        examTypeId: examTypeId,
      })
      .orderBy({ 'exam.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async update(id: string, dto: UpdateExamDto) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('Exam not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }

  async icon(image: string, result: Exam) {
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
      throw new NotFoundException('Exam not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }
}