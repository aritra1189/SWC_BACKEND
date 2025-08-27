import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StudyMaterial } from './entities/study-material.entity';
import { CreateStudyMaterialDto, UpdateStudyMaterialDto, StudyMaterialPaginationDto, StudyMaterialFilterDto } from './dto/create-study-material.dto';
import { join } from 'path';
import { unlinkSync } from 'fs';
import { DefaultStatus } from 'src/enum';
import { Subject } from 'src/subject/entities/subject.entity';
import { Unit } from 'src/unit/entities/unit.entity';

@Injectable()
export class StudyMaterialService {
  constructor(
    @InjectRepository(StudyMaterial)
    private readonly repo: Repository<StudyMaterial>,
    @InjectRepository(Subject)
    private readonly subjectRepo: Repository<Subject>,
    @InjectRepository(Unit)
    private readonly unitRepo: Repository<Unit>,
  ) { }

  async create(dto: CreateStudyMaterialDto) {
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

  async findAll(dto: StudyMaterialPaginationDto) {
    const queryBuilder = this.repo.createQueryBuilder('studyMaterial')
      .leftJoinAndSelect('studyMaterial.unit', 'unit')
      .leftJoinAndSelect('unit.subject', 'subject')
      .leftJoinAndSelect('subject.subMaster', 'subMaster')
      .leftJoinAndSelect('subject.grade', 'grade')
      .leftJoinAndSelect('subject.stream', 'stream')
      .leftJoinAndSelect('subject.semester', 'semester')
      .leftJoinAndSelect('subject.degree', 'degree')
      .leftJoinAndSelect('subject.university', 'university')
      .select([
        'studyMaterial.id',
        'studyMaterial.title',
        'studyMaterial.description',
        'studyMaterial.fileUrl',
        'studyMaterial.filePath',
        'studyMaterial.thumbnailUrl',
        'studyMaterial.thumbnailPath',
        'studyMaterial.price',
        'studyMaterial.accessTypes',
        'studyMaterial.createdAt',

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
      queryBuilder.andWhere('studyMaterial.unitId = :unitId', { unitId: dto.unitId });
    }

    if (dto.accessTypes) {
      queryBuilder.andWhere('studyMaterial.accessTypes = :accessTypes', { accessTypes: dto.accessTypes });
    }

    if (dto.accessTypes) {
      queryBuilder.andWhere('studyMaterial.accessTypes = :accessTypes', { accessTypes: dto.accessTypes });
    }

    const [result, total] = await queryBuilder
      .orderBy({ 'studyMaterial.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(dto: StudyMaterialFilterDto) {
    const queryBuilder = this.repo.createQueryBuilder('studyMaterial')
      .leftJoinAndSelect('studyMaterial.unit', 'unit')
      .leftJoinAndSelect('unit.subject', 'subject')
      .leftJoinAndSelect('subject.subMaster', 'subMaster')
      .leftJoinAndSelect('subject.grade', 'grade')
      .leftJoinAndSelect('subject.stream', 'stream')
      .leftJoinAndSelect('subject.semester', 'semester')
      .leftJoinAndSelect('subject.degree', 'degree')
      .leftJoinAndSelect('subject.university', 'university')
      .select([
        'studyMaterial.id',
        'studyMaterial.title',
        'studyMaterial.description',
        'studyMaterial.fileUrl',
        'studyMaterial.thumbnailUrl',
        'studyMaterial.thumbnailPath',
        'studyMaterial.price',
        'studyMaterial.accessTypes',
        'studyMaterial.createdAt',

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
      queryBuilder.andWhere('studyMaterial.unitId = :unitId', { unitId: dto.unitId });
    }

    if (dto.accessTypes) {
      queryBuilder.andWhere('studyMaterial.accessTypes = :accessTypes', { accessTypes: dto.accessTypes });
    }

    const [result, total] = await queryBuilder
      .orderBy({ 'studyMaterial.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async findOne(id: string) {
    const result = await this.repo.findOne({
      where: { id },
      relations: ['unit']
    });
    if (!result) {
      throw new NotFoundException('Study material not found!');
    }
    return result;
  }

  async getStudyContent(id: string) {
    const result = await this.repo.findOne({
      where: { id },
      relations: ['unit']
    });
    if (!result) {
      throw new NotFoundException('Study material not found!');
    }
    return result;
  }

  async update(id: string, dto: UpdateStudyMaterialDto) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Study material not found!');
    }
    Object.assign(result, dto);
    return this.repo.save(result);
  }

  async pdf(file: string, result: StudyMaterial) {
    if (result.fileUrl) {
      const oldPath = join(__dirname, '..', '..', result.filePath);
      try {
        await unlinkSync(oldPath);
      } catch (err) {
        console.warn(`Failed to delete old file: ${oldPath}`, err.message);
      }
    }
    const obj = Object.assign(result, {
      fileUrl: process.env.SWC_CDN_LINK + file,
      filePath: file,
    });
    return this.repo.save(obj);
  }

  async thumbnail(file: string, result: StudyMaterial) {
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