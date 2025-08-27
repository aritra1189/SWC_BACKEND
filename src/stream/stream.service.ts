import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateStreamDto, StreamPaginationDto } from './dto/create-stream.dto';
import { UpdateStreamDto } from './dto/update-stream.dto';
import { Stream } from './entities/stream.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { DefaultStatus } from 'src/enum';
import { DefaultStatusDto } from 'src/common/dto/default-status.dto';

@Injectable()
export class StreamService {
  constructor(
    @InjectRepository(Stream) private readonly repo: Repository<Stream>,
  ) {}

  async create(dto: CreateStreamDto) {
    const result = await this.repo.findOne({
      where: { name: dto.name},
    });
    if (result) {
      throw new ConflictException(
        'This stream already exists!',
      );
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll(dto: StreamPaginationDto) {
    const keyword = dto.keyword || '';
    const query = await this.repo
      .createQueryBuilder('stream')
      .where('stream.status = :status', {
        status: dto.status,
      });
    if (keyword.length > 0) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('stream.name LIKE :keyword', {
            keyword: '%' + keyword + '%',
          });
        }),
      );
    }
    const [result, total] = await query
      .orderBy({ 'stream.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(gradeId: string) {
    const [result, total] = await this.repo
      .createQueryBuilder('stream')
      .select(['stream.id', 'stream.name', 'stream.status', 'stream.createdAt'])
      .where('stream.status = :status', {
        status: DefaultStatus.ACTIVE,
      })
      .orderBy({ 'stream.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async update(id: string, dto: UpdateStreamDto) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('Stream not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }

  async status(id: string, dto: DefaultStatusDto) {
    const result = await this.repo.findOne({ where: { id: id } });
    if (!result) {
      throw new NotFoundException('Grade not found!');
    }
    const obj = Object.assign(result, dto);
    return this.repo.save(obj);
  }
}
