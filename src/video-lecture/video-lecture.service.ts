import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VideoLecture } from './entities/video-lecture.entity';
import { CreateVideoLectureDto, Filter, UpdateVideoLectureDto, VideoLecturePaginationDto } from './dto/create-video-lecture.dto';
import { Subject } from 'src/subject/entities/subject.entity';
import { Unit } from 'src/unit/entities/unit.entity';
import { join } from 'path';
import { unlinkSync } from 'fs';

@Injectable()
export class VideoLectureService {
  constructor(
    @InjectRepository(VideoLecture)
    private readonly repo: Repository<VideoLecture>,
    @InjectRepository(Subject)
    private readonly subjectRepo: Repository<Subject>,
    @InjectRepository(Unit)
    private readonly unitRepo: Repository<Unit>,
  ) { }

  async create(dto: CreateVideoLectureDto) {
    if (dto.subjectId) {
      const subject = await this.subjectRepo.findOne({ where: { id: dto.subjectId } });
      if (!subject) {
        throw new NotFoundException('Subject not found');
      }
    }

    if (dto.unitId) {
      const unit = await this.unitRepo.findOne({ where: { id: dto.unitId } });
      if (!unit) {
        throw new NotFoundException('Unit not found');
      }
    }

    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll(dto: VideoLecturePaginationDto) {
    const queryBuilder = this.repo.createQueryBuilder('videoLecture')
      .leftJoinAndSelect('videoLecture.unit', 'unit')
      .leftJoinAndSelect('unit.subject', 'subject')
      .leftJoinAndSelect('subject.subMaster', 'subMaster')
      .leftJoinAndSelect('subject.grade', 'grade')
      .leftJoinAndSelect('subject.stream', 'stream')
      .leftJoinAndSelect('subject.semester', 'semester')
      .leftJoinAndSelect('subject.degree', 'degree')
      .leftJoinAndSelect('subject.university', 'university')
      .select([
        'videoLecture.id',
        'videoLecture.title',
        'videoLecture.description',
        'videoLecture.videoUrl',
        'videoLecture.thumbnailUrl',
        'videoLecture.thumbnailPath',
        'videoLecture.duration',
        'videoLecture.price',
        'videoLecture.accessTypes',
        'videoLecture.subjectId',
        'videoLecture.unitId',
        'videoLecture.createdAt',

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
      queryBuilder.andWhere('videoLecture.unitId = :unitId', { unitId: dto.unitId });
    }

    if (dto.subjectId) {
      queryBuilder.andWhere('videoLecture.subjectId = :subjectId', { subjectId: dto.subjectId });
    }

    if (dto.accessTypes) {
      queryBuilder.andWhere('videoLecture.accessTypes = :accessTypes', { accessTypes: dto.accessTypes });
    }

    const [result, total] = await queryBuilder
      .orderBy({ 'videoLecture.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(dto: Filter) {
    const queryBuilder = this.repo.createQueryBuilder('videoLecture')
      .leftJoinAndSelect('videoLecture.unit', 'unit')
      .leftJoinAndSelect('unit.subject', 'subject')
      .leftJoinAndSelect('subject.subMaster', 'subMaster')
      .leftJoinAndSelect('subject.grade', 'grade')
      .leftJoinAndSelect('subject.stream', 'stream')
      .leftJoinAndSelect('subject.semester', 'semester')
      .leftJoinAndSelect('subject.degree', 'degree')
      .leftJoinAndSelect('subject.university', 'university')
      .select([
        'videoLecture.id',
        'videoLecture.title',
        'videoLecture.description',
        'videoLecture.videoUrl',
        'videoLecture.thumbnailUrl',
        'videoLecture.thumbnailPath',
        'videoLecture.duration',
        'videoLecture.price',
        'videoLecture.accessTypes',
        'videoLecture.createdAt',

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
      queryBuilder.andWhere('videoLecture.unitId = :unitId', { unitId: dto.unitId });
    }

    if (dto.accessTypes) {
      queryBuilder.andWhere('videoLecture.accessTypes = :accessTypes', { accessTypes: dto.accessTypes });
    }

    const [result, total] = await queryBuilder
      .orderBy({ 'videoLecture.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async findOne(id: string) {
    const result = await this.repo.findOne({
      where: { id },
      relations: ['unit']
    });
    if (!result) {
      throw new NotFoundException('Video lecture not found!');
    }
    return result;
  }

  async thumbnail(file: string, result: VideoLecture) {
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

  async update(id: string, dto: UpdateVideoLectureDto) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Video lecture not found!');
    }
    Object.assign(result, dto);
    return this.repo.save(result);
  }

  

}