import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateGradeStreamDto } from './dto/create-grade-stream.dto';
import { UpdateGradeStreamDto } from './dto/update-grade-stream.dto';
import { GradeStream } from './entities/grade-stream.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DefaultStatus } from 'src/enum';

@Injectable()
export class GradeStreamService {
  constructor(
    @InjectRepository(GradeStream)
    private readonly repo: Repository<GradeStream>,
  ) {}

  async create(dto: CreateGradeStreamDto) {
    const result = await this.repo.findOne({
      where: { gradeId: dto.gradeId, streamId: dto.streamId },
    });
    if (result) {
      throw new ConflictException('This Grade & Stream already connected!');
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll() {
    const [result, total] = await this.repo
      .createQueryBuilder('gradeStream')
      .leftJoinAndSelect('gradeStream.grade', 'grade')
      .leftJoinAndSelect('gradeStream.stream', 'stream')
      .select([
        'gradeStream.id',
        'gradeStream.createdAt',

        'grade.id',
        'grade.name',
        'grade.status',

        'stream.id',
        'stream.name',
        'stream.status',
      ])
      .orderBy({ 'gradeStream.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(gradeId: string) {
    const result = await this.repo
      .createQueryBuilder('gradeStream')
      .leftJoinAndSelect('gradeStream.grade', 'grade')
      .leftJoinAndSelect('gradeStream.stream', 'stream')
      .select([
        'gradeStream.id',
        'gradeStream.createdAt',

        'grade.id',
        'grade.name',
        'grade.status',

        'stream.id',
        'stream.name',
        'stream.status',
      ])
      .where('grade.id = :id AND stream.status = :status', {
        id: gradeId,
        status: DefaultStatus.ACTIVE,
      })
      .getMany();
    return { result };
  }

  async remove(id: string) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('Not found!');
    }
    return this.repo.remove(result);
  }
}
