import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateStreamSemDto } from './dto/create-stream-sem.dto';
import { UpdateStreamSemDto } from './dto/update-stream-sem.dto';
import { StreamSem } from './entities/stream-sem.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DefaultStatus } from 'src/enum';

@Injectable()
export class StreamSemService {
  constructor(
    @InjectRepository(StreamSem)
    private readonly repo: Repository<StreamSem>,
  ) {}

  async create(dto: CreateStreamSemDto) {
    const result = await this.repo.findOne({
      where: { semesterId: dto.semesterId, streamId: dto.streamId },
    });
    if (result) {
      throw new ConflictException('This Stream & Semester already connected!');
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll() {
    const [result, total] = await this.repo
      .createQueryBuilder('streamSem')
      .leftJoinAndSelect('streamSem.stream', 'stream')
      .leftJoinAndSelect('streamSem.semester', 'semester')
      .select([
        'streamSem.id',
        'streamSem.createdAt',

        'stream.id',
        'stream.name',
        'stream.status',

        'semester.id',
        'semester.name',
        'semester.status',
      ])
      .orderBy({ 'streamSem.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(streamId: string) {
    const result = await this.repo
      .createQueryBuilder('streamSem')
      .leftJoinAndSelect('streamSem.stream', 'stream')
      .leftJoinAndSelect('streamSem.semester', 'semester')
      .select([
        'streamSem.id',
        'streamSem.createdAt',

        'stream.id',
        'stream.name',
        'stream.status',

        'semester.id',
        'semester.name',
        'semester.status',
      ])
      .where('stream.id = :id AND semester.status = :status', {
        id: streamId,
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
