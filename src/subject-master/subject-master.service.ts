import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateSubjectMasterDto } from './dto/create-subject-master.dto';
import { UpdateSubjectMasterDto } from './dto/update-subject-master.dto';
import { SubjectMaster } from './entities/subject-master.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { DefaultStatusPaginationDto } from 'src/common/dto/default-status-pagination.dto';
import { DefaultStatusDto } from 'src/common/dto/default-status.dto';
import { unlink } from 'fs/promises';
import { join } from 'path';

@Injectable()
export class SubjectMasterService {
  constructor(
    @InjectRepository(SubjectMaster)
    private readonly repo: Repository<SubjectMaster>,
  ) {}

  async create(dto: CreateSubjectMasterDto) {
    const result = await this.repo.findOne({ where: { name: dto.name } });
    if (result) {
      throw new ConflictException('Subject already exists!');
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll(dto: DefaultStatusPaginationDto) {
    const keyword = dto.keyword || '';
    const query = await this.repo
      .createQueryBuilder('subjectMaster')
      .where('subjectMaster.status = :status', { status: dto.status });
    if (keyword && keyword.length > 0) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('subjectMaster.name LIKE :keyword ', {
            keyword: '%' + keyword + '%',
          });
        }),
      );
    }
    const [result, total] = await query
      .orderBy({ 'subjectMaster.createdAt': 'DESC' })
      .take(dto.limit)
      .skip(dto.offset)
      .getManyAndCount();
    return { result, total };
  }

  async findOne(id: string) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Subject not found!');
    }
    return result;
  }

  async update(id: string, dto: UpdateSubjectMasterDto) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Subject not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }

  async image(image: string, result: SubjectMaster) {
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
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Subject not found!');
    }
    const obj = Object.assign(result, { status: dto.status });
    return this.repo.save(obj);
  }
}
