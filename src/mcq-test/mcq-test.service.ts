import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { McqTest } from './entities/mcq-test.entity';
import { CreateMcqTestDto, UpdateMcqTestDto, McqTestPaginationDto, McqTestFilterDto } from './dto/create-mcq-test.dto';
import { Unit } from 'src/unit/entities/unit.entity';
import { Subject } from 'src/subject/entities/subject.entity';
import { join } from 'path';
import { unlinkSync } from 'fs';

@Injectable()
export class McqTestService {
  constructor(
    @InjectRepository(McqTest)
    private readonly repo: Repository<McqTest>,
    @InjectRepository(Unit)
    private readonly unitRepo: Repository<Unit>,
    @InjectRepository(Subject)
    private readonly subjectRepo: Repository<Subject>,
  ) { }

  async create(dto: CreateMcqTestDto) {
    const existingMcqTest = await this.repo.findOne({ where: { title: dto.title } });
    if (existingMcqTest) {
      throw new ConflictException('MCQ Test with this title already exists');
    }
    if (dto.unitId) {
      const unit = await this.unitRepo.findOne({ where: { id: dto.unitId }, relations: ['subject'] });
      if (!unit) {
        throw new NotFoundException('Unit not found');
      }
      if (dto.subjectId && unit.subject.id !== dto.subjectId) {
        throw new NotFoundException('Subject not found for this unit');
      }
    }
    if (dto.subjectId) {
      const subject = await this.subjectRepo.findOne({ where: { id: dto.subjectId } });
      if (!subject) {
        throw new NotFoundException('Subject not found');
      }
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll(dto: McqTestPaginationDto) {
    const queryBuilder = this.repo.createQueryBuilder('mcqTest')
      .leftJoinAndSelect('mcqTest.unit', 'unit')
      .leftJoinAndSelect('unit.subject', 'subject')
      .leftJoinAndSelect('subject.subMaster', 'subMaster')
      .leftJoinAndSelect('subject.grade', 'grade')
      .leftJoinAndSelect('subject.stream', 'stream')
      .leftJoinAndSelect('subject.semester', 'semester')
      .leftJoinAndSelect('subject.degree', 'degree')
      .leftJoinAndSelect('subject.university', 'university')
      .select([
        'mcqTest.id',
        'mcqTest.title',
        'mcqTest.description',
        'mcqTest.timeLimit',
        'mcqTest.thumbnailUrl',
        'mcqTest.thumbnailPath',
        'mcqTest.price',
        'mcqTest.accessTypes',
        'mcqTest.createdAt',

        'unit.id',
        'unit.name',

        'subject.id',
        'subject.subMasterId',
        'subject.gradeId',
        'subject.streamId',
        'subject.semesterId',
        'subject.degreeId',
        'subject.universityId',

        'subMaster.id',
        'subMaster.name',


        'grade.id',
        'grade.name',

        'stream.id',
        'stream.name',

        'semester.id',
        'semester.name',

        'degree.id',
        'degree.name',

        'university.id',
        'university.name'
      ]);

    if (dto.unitId) {
      queryBuilder.andWhere('mcqTest.unitId = :unitId', { unitId: dto.unitId });
    }

    if (dto.accessTypes) {
      queryBuilder.andWhere('mcqTest.accessTypes = :accessTypes', { accessTypes: dto.accessTypes });
    }



    const [result, total] = await queryBuilder
      .orderBy({ 'mcqTest.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findOne(id: string) {
    const result = await this.repo.findOne({
      where: { id },
      relations: ['unit']
    });
    if (!result) {
      throw new NotFoundException('MCQ test not found!');
    }
    return result;
  }

  async getTestContent(id: string) {
    const result = await this.repo.findOne({
      where: { id },
      relations: ['unit']
    });
    if (!result) {
      throw new NotFoundException('MCQ test not found!');
    }
    return result;
  }

  async update(id: string, dto: UpdateMcqTestDto) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('MCQ test not found!');
    }
    Object.assign(result, dto);
    return this.repo.save(result);
  }




  async findByUser(dto: McqTestFilterDto) {
    const queryBuilder = this.repo.createQueryBuilder('mcqTest')
      .leftJoinAndSelect('mcqTest.unit', 'unit')
      .leftJoinAndSelect('unit.subject', 'subject')
      .leftJoinAndSelect('subject.subMaster', 'subMaster')
      .leftJoinAndSelect('subject.grade', 'grade')
      .leftJoinAndSelect('subject.stream', 'stream')
      .leftJoinAndSelect('subject.semester', 'semester')
      .leftJoinAndSelect('subject.degree', 'degree')
      .leftJoinAndSelect('subject.university', 'university')
      .select([
        'mcqTest.id',
        'mcqTest.title',
        'mcqTest.description',
        'mcqTest.timeLimit',
        'mcqTest.thumbnailUrl',
        'mcqTest.thumbnailPath',
        'mcqTest.price',
        'mcqTest.accessTypes',
        'mcqTest.createdAt',
        'unit.id',
        'unit.name',
        'subject.id',
        'subject.subMasterId',
        'subject.gradeId',
        'subject.streamId',
        'subject.semesterId',
        'subject.degreeId',
        'subject.universityId',
        'subMaster.id',
        'subMaster.name',
        'subMaster.image',
        'grade.id',
        'grade.name',
        'stream.id',
        'stream.name',
        'semester.id',
        'semester.name',
        'degree.id',
        'degree.name',
        'university.id',
        'university.name'
      ]);

    if (dto.unitId) {
      queryBuilder.andWhere('mcqTest.unitId = :unitId', { unitId: dto.unitId });
    }

    if (dto.accessTypes) {
      queryBuilder.andWhere('mcqTest.accessTypes = :accessTypes', { accessTypes: dto.accessTypes });
    }

    const [result, total] = await queryBuilder
      .orderBy({ 'mcqTest.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async thumbnail(file: string, result: McqTest) {
    if (result.thumbnailPath) {
      const oldPath = join(__dirname, '..', '..', result.thumbnailPath);
      try {
        await unlinkSync(oldPath);
      } catch (err) {
        console.warn(`Failed to delete old thumbnail: ${oldPath}`, err.message);
      }
    }
    const obj = Object.assign(result, {
      thumbnailUrl: process.env.SWC_CDN_LINK + file,
      thumbnailPath: file,
    });
    return this.repo.save(obj);
  }
}
