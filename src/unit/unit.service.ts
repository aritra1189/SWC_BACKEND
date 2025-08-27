import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Unit } from './entities/unit.entity';
import { Subject } from 'src/subject/entities/subject.entity';
import { VideoLecture } from 'src/video-lecture/entities/video-lecture.entity';
import { AudioLecture } from 'src/audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from 'src/study-material/entities/study-material.entity';
import { McqTest } from 'src/mcq-test/entities/mcq-test.entity';
import { CreateUnitDto, UpdateUnitDto, UnitPaginationDto } from './dto/create-unit.dto';
import { AddContentToUnitDto } from './dto/unit-content.dto';
import { AccessTypes, PurchaseType } from 'src/enum';
import { join } from 'path';
import { unlink } from 'fs/promises';
import { AccessControlService } from '../access-control/access-control.service';

@Injectable()
export class UnitService {
  constructor(
    @InjectRepository(Unit)
    private readonly repo: Repository<Unit>,
    @InjectRepository(Subject)
    private readonly subjectRepo: Repository<Subject>,
    @InjectRepository(VideoLecture)
    private readonly videoRepo: Repository<VideoLecture>,
    @InjectRepository(AudioLecture)
    private readonly audioRepo: Repository<AudioLecture>,
    @InjectRepository(StudyMaterial)
    private readonly studyRepo: Repository<StudyMaterial>,
    @InjectRepository(McqTest)
    private readonly mcqRepo: Repository<McqTest>,
    private readonly accessControlService: AccessControlService,
  ) { }

  async create(dto: CreateUnitDto) {
    const subject = await this.subjectRepo.findOne({ where: { id: dto.subjectId } });
    if (!subject) {
      throw new NotFoundException('Subject not found');
    }

    const existingUnit = await this.repo.findOne({ where: { name: dto.name, subjectId: dto.subjectId } });
    if (existingUnit) {
      throw new ConflictException('Unit with this name already exists in the subject');
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll(dto: UnitPaginationDto) {
    const queryBuilder = this.repo.createQueryBuilder('unit')
      .leftJoinAndSelect('unit.subject', 'subject')
      .leftJoinAndSelect('subject.subMaster', 'subMaster')
      .leftJoinAndSelect('subject.grade', 'grade')
      .leftJoinAndSelect('subject.stream', 'stream')
      .leftJoinAndSelect('subject.semester', 'semester')
      .leftJoinAndSelect('subject.degree', 'degree')
      .leftJoinAndSelect('subject.university', 'university')
      .select([
        'unit.id',
        'unit.name',
        'unit.description',
        'unit.status',
        'unit.createdAt',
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

    if (dto.subjectId) {
      queryBuilder.andWhere('unit.subjectId = :subjectId', { subjectId: dto.subjectId });
    }

    if (dto.status) {
      queryBuilder.andWhere('unit.status = :status', { status: dto.status });
    }

    const [result, total] = await queryBuilder
      .orderBy({ 'unit.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(dto: UnitPaginationDto) {
    const queryBuilder = this.repo.createQueryBuilder('unit')
      .leftJoinAndSelect('unit.subject', 'subject')
      .leftJoinAndSelect('subject.subMaster', 'subMaster')
      .leftJoinAndSelect('subject.grade', 'grade')
      .leftJoinAndSelect('subject.stream', 'stream')
      .leftJoinAndSelect('subject.semester', 'semester')
      .leftJoinAndSelect('subject.degree', 'degree')
      .leftJoinAndSelect('subject.university', 'university')
      .select([
        'unit.id',
        'unit.name',
        'unit.description',
        'unit.imgUrl',
        'unit.imgPath',
        'unit.status',
        'unit.createdAt',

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
      ])
      .where('unit.status = :status', { status: 'Active' });

    if (dto.subjectId) {
      queryBuilder.andWhere('unit.subjectId = :subjectId', { subjectId: dto.subjectId });
    }

    const [result, total] = await queryBuilder
      .orderBy({ 'unit.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async findOne(id: string, userId?: string) {
    const unit = await this.repo.findOne({
      where: { id },
      relations: ['videoLectures', 'audioLectures', 'studyMaterials', 'mcqTests']
    });
    if (!unit) {
      throw new NotFoundException('Unit not found!');
    }

    if (userId) {
      // Add access flags to content for user
      const unitWithAccess = {
        ...unit,
        videoLectures: unit.videoLectures.map(video => ({ ...video, hasAccess: true })),
        audioLectures: await Promise.all(unit.audioLectures.map(async audio => ({
          ...audio,
          hasAccess: audio.accessTypes === AccessTypes.FREE || await this.accessControlService.checkContentAccess(userId, PurchaseType.AUDIO_LECTURE, audio.id)
        }))),
        studyMaterials: await Promise.all(unit.studyMaterials.map(async study => ({
          ...study,
          hasAccess: study.accessTypes === AccessTypes.FREE || await this.accessControlService.checkContentAccess(userId, PurchaseType.STUDY_MATERIAL, study.id)
        }))),
        mcqTests: await Promise.all(unit.mcqTests.map(async mcq => ({
          ...mcq,
          hasAccess: mcq.accessTypes === AccessTypes.FREE || await this.accessControlService.checkContentAccess(userId, PurchaseType.MCQ_TEST, mcq.id)
        })))
      };
      return unitWithAccess;
    }

    return unit;
  }

  async update(id: string, dto: UpdateUnitDto) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Unit not found!');
    }
    Object.assign(result, dto);
    return this.repo.save(result);
  }

  async pdf(pdf: string, result: Unit) {
    if (result.pdfPath) {
      const oldPath = join(__dirname, '..', '..', result.pdfPath);
      try {
        await unlink(oldPath);
      } catch (err) {
        console.warn(`Failed to delete old pdf: ${oldPath}`, err.message);
      }
    }
    const obj = Object.assign(result, {
      pdfUrl: process.env.SWC_CDN_LINK + pdf,
      pdfPath: pdf,
    });
    return this.repo.save(obj);
  }

  async image(image: string, result: Unit) {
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

  async status(id: string, dto: UpdateUnitDto) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Unit not found!');
    }
    Object.assign(result, dto);
    return this.repo.save(result);
  }
}