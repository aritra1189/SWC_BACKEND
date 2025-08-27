import { Injectable, NotFoundException } from '@nestjs/common';
import {
  CreateSubjectDto,
  SubjectPaginationDto,
} from './dto/create-subject.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Subject } from './entities/subject.entity';
import { Brackets, Repository } from 'typeorm';

@Injectable()
export class SubjectService {
  constructor(
    @InjectRepository(Subject) private readonly repo: Repository<Subject>,
  ) { }

  async create(dto: CreateSubjectDto) {
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll(dto: SubjectPaginationDto) {
    const query = await this.repo
      .createQueryBuilder('subject')
      .leftJoinAndSelect('subject.subMaster', 'subMaster')
      .leftJoinAndSelect('subject.grade', 'grade')
      .leftJoinAndSelect('subject.stream', 'stream')
      .leftJoinAndSelect('subject.semester', 'semester')
      .leftJoinAndSelect('subject.degree', 'degree')
      .leftJoinAndSelect('subject.university', 'university')
      .select([
        'subject.id',
        'subject.subMasterId',
        'subject.gradeId',
        'subject.streamId',
        'subject.semesterId',
        'subject.degreeId',
        'subject.universityId',
        'subject.createdAt',


        'subMaster.id',
        'subMaster.name',
        'subMaster.image',
        'subMaster.status',

        'grade.id',
        'grade.name',

        'stream.id',
        'stream.name',

        'semester.id',
        'semester.name',

        'degree.id',
        'degree.name',

        'university.id',
        'university.name',
      ]);
    if (dto.gradeId && dto.gradeId.length > 0) {
      query.andWhere('subject.gradeId = :gradeId', { gradeId: dto.gradeId });
    }
    if (dto.streamId && dto.streamId.length > 0) {
      query.andWhere('subject.streamId = :streamId', {
        streamId: dto.streamId,
      });
    }
    if (dto.semesterId && dto.semesterId.length > 0) {
      query.andWhere('subject.semesterId = :semesterId', {
        semesterId: dto.semesterId,
      });
    }
    if (dto.degreeId && dto.degreeId.length > 0) {
      query.andWhere('subject.degreeId = :degreeId', {
        degreeId: dto.degreeId,
      });
    }
    if (dto.universityId && dto.universityId.length > 0) {
      query.andWhere('subject.universityId = :universityId', {
        universityId: dto.universityId,
      });
    }
    if (dto.subMasterId && dto.subMasterId.length > 0) {
      query.andWhere('subject.subMasterId = :subMasterId', {
        subMasterId: dto.subMasterId,
      });
    }

    const [result, total] = await query
      .take(dto.limit)
      .skip(dto.offset)
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(dto: SubjectPaginationDto) {
    const query = await this.repo
      .createQueryBuilder('subject')
      .leftJoinAndSelect('subject.subMaster', 'subMaster')
      .leftJoinAndSelect('subject.grade', 'grade')
      .leftJoinAndSelect('subject.stream', 'stream')
      .leftJoinAndSelect('subject.semester', 'semester')
      .leftJoinAndSelect('subject.degree', 'degree')
      .leftJoinAndSelect('subject.university', 'university')
      .leftJoinAndSelect('subject.exam', 'exam')
      .select([
        'subject.id',
        'subject.subMasterId',
        'subject.gradeId',
        'subject.streamId',
        'subject.semesterId',
        'subject.degreeId',
        'subject.universityId',
        'subject.createdAt',

        'subMaster.id',
        'subMaster.name',
        'subMaster.image',
        'subMaster.status',

        'grade.id',
        'grade.name',

        'stream.id',
        'stream.name',

        'semester.id',
        'semester.name',

        'degree.id',
        'degree.name',

        'university.id',
        'university.name',

        'exam.id',
        'exam.name',

      ]);
    if (dto.gradeId && dto.gradeId.length > 0) {
      query.andWhere('subject.gradeId = :gradeId', { gradeId: dto.gradeId });
    }
    if (dto.streamId && dto.streamId.length > 0) {
      query.andWhere('subject.streamId = :streamId', {
        streamId: dto.streamId,
      });
    }
    if (dto.semesterId && dto.semesterId.length > 0) {
      query.andWhere('subject.semesterId = :semesterId', {
        semesterId: dto.semesterId,
      });
    }
    if (dto.degreeId && dto.degreeId.length > 0) {
      query.andWhere('subject.degreeId = :degreeId', {
        degreeId: dto.degreeId,
      });
    }
    if (dto.universityId && dto.universityId.length > 0) {
      query.andWhere('subject.universityId = :universityId', {
        universityId: dto.universityId,
      });
    }
    if (dto.subMasterId && dto.subMasterId.length > 0) {
      query.andWhere('subject.subMasterId = :subMasterId', {
        subMasterId: dto.subMasterId,
      });
    }
    const [result, total] = await query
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

  async update(id: string, dto: UpdateSubjectDto) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Subject not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }
}
