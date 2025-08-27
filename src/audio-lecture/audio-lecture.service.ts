import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AudioLecture } from './entities/audio-lecture.entity';
import { CreateAudioLectureDto, UpdateAudioLectureDto, AudioLecturePaginationDto, Filter } from './dto/create-audio-lecture.dto';
import { Subject } from 'src/subject/entities/subject.entity';
import { Unit } from 'src/unit/entities/unit.entity';
import { join } from 'path';
import { unlinkSync } from 'fs';

@Injectable()
export class AudioLectureService {
  constructor(
    @InjectRepository(AudioLecture)
    private readonly repo: Repository<AudioLecture>,
    @InjectRepository(Subject)
    private readonly subjectRepo: Repository<Subject>,
    @InjectRepository(Unit)
    private readonly unitRepo: Repository<Unit>,
  ) { }

  async create(dto: CreateAudioLectureDto) {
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

  async findAll(dto: AudioLecturePaginationDto) {
    const queryBuilder = this.repo.createQueryBuilder('audioLecture')
      .leftJoinAndSelect('audioLecture.unit', 'unit')
      .leftJoinAndSelect('unit.subject', 'subject')
      .leftJoinAndSelect('subject.subMaster', 'subMaster')
      .leftJoinAndSelect('subject.grade', 'grade')
      .leftJoinAndSelect('subject.stream', 'stream')
      .leftJoinAndSelect('subject.semester', 'semester')
      .leftJoinAndSelect('subject.degree', 'degree')
      .leftJoinAndSelect('subject.university', 'university')
      .select([
        'audioLecture.id',
        'audioLecture.title',
        'audioLecture.description',
        'audioLecture.audioUrl',
        'audioLecture.audioPath',
        'audioLecture.thumbnailUrl',
        'audioLecture.thumbnailPath',
        'audioLecture.duration',
        'audioLecture.price',
        'audioLecture.accessTypes',
        'audioLecture.createdAt',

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
      queryBuilder.andWhere('audioLecture.unitId = :unitId', { unitId: dto.unitId });
    }

    if (dto.accessTypes) {
      queryBuilder.andWhere('audioLecture.accessTypes = :accessTypes', { accessTypes: dto.accessTypes });
    }

    const [result, total] = await queryBuilder
      .orderBy({ 'audioLecture.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(dto: Filter) {
    const queryBuilder = this.repo.createQueryBuilder('audioLecture')
      .leftJoinAndSelect('audioLecture.unit', 'unit')
      .leftJoinAndSelect('unit.subject', 'subject')
      .leftJoinAndSelect('subject.subMaster', 'subMaster')
      .leftJoinAndSelect('subject.grade', 'grade')
      .leftJoinAndSelect('subject.stream', 'stream')
      .leftJoinAndSelect('subject.semester', 'semester')
      .leftJoinAndSelect('subject.degree', 'degree')
      .leftJoinAndSelect('subject.university', 'university')
      .select([
        'audioLecture.id',
        'audioLecture.title',
        'audioLecture.description',
        'audioLecture.audioUrl',
        'audioLecture.audioPath',
        'audioLecture.thumbnailUrl',
        'audioLecture.thumbnailPath',
        'audioLecture.duration',
        'audioLecture.price',
        'audioLecture.accessTypes',
        'audioLecture.createdAt',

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
      queryBuilder.andWhere('audioLecture.unitId = :unitId', { unitId: dto.unitId });
    }

    if (dto.accessTypes) {
      queryBuilder.andWhere('audioLecture.accessTypes = :accessTypes', { accessTypes: dto.accessTypes });
    }

    const [result, total] = await queryBuilder
      .orderBy({ 'audioLecture.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async findOne(id: string) {
    const result = await this.repo.findOne({
      where: { id },
      relations: ['unit']
    });
    if (!result) {
      throw new NotFoundException('Audio lecture not found!');
    }
    return result;
  }

  async getAudioContent(id: string) {
    const result = await this.repo.findOne({
      where: { id },
      relations: ['unit']
    });
    if (!result) {
      throw new NotFoundException('Audio lecture not found!');
    }
    return result;
  }

  async update(id: string, dto: UpdateAudioLectureDto) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Audio lecture not found!');
    }
    Object.assign(result, dto);
    return this.repo.save(result);
  }
  async audio(audio: string, result: AudioLecture) {
    if (result.audioPath) {
      const oldPath = join(__dirname, '..', '..', result.audioPath);
      try {
        await unlinkSync(oldPath);
      } catch (err) {
        console.warn(`Failed to delete old audio: ${oldPath}`, err.message);
      }
    }
    const obj = Object.assign(result, {
      audioUrl: process.env.SWC_CDN_LINK + audio,
      audioPath: audio,
    });
    return this.repo.save(obj);
  }

  async thumbnail(file: string, result: AudioLecture) {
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