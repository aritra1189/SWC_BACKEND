import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateLevelDegreeDto } from './dto/create-level-degree.dto';
import { UpdateLevelDegreeDto } from './dto/update-level-degree.dto';
import { LevelDegree } from './entities/level-degree.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DefaultStatus } from 'src/enum';

@Injectable()
export class LevelDegreeService {
  constructor(
    @InjectRepository(LevelDegree)
    private readonly repo: Repository<LevelDegree>,
  ) {}

  async create(dto: CreateLevelDegreeDto) {
    const result = await this.repo.findOne({
      where: { levelId: dto.levelId, degreeId: dto.degreeId },
    });
    if (result) {
      throw new ConflictException('This Level & Degree already connected!');
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll() {
    const [result, total] = await this.repo
      .createQueryBuilder('levelDegree')
      .leftJoinAndSelect('levelDegree.level', 'level')
      .leftJoinAndSelect('levelDegree.degree', 'degree')
      .select([
        'levelDegree.id',
        'levelDegree.createdAt',

        'level.id',
        'level.name',
        'level.image',
        'level.status',

        'degree.id',
        'degree.name',
        'degree.status',
      ])
      .orderBy({ 'levelDegree.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(levelId: string) {
    const result = await this.repo
      .createQueryBuilder('levelDegree')
      .leftJoinAndSelect('levelDegree.level', 'level')
      .leftJoinAndSelect('levelDegree.degree', 'degree')
      .select([
        'levelDegree.id',
        'levelDegree.createdAt',

        'level.id',
        'level.name',

        'degree.id',
        'degree.name',
        'degree.status',
      ])
      .where('level.id = :id AND degree.status = :status', {
        id: levelId,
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
