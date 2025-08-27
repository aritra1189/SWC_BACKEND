import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUniSemDto } from './dto/create-uni-sem.dto';
import { UpdateUniSemDto } from './dto/update-uni-sem.dto';
import { UniSem } from './entities/uni-sem.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DefaultStatus } from 'src/enum';

@Injectable()
export class UniSemService {
  constructor(
    @InjectRepository(UniSem)
    private readonly repo: Repository<UniSem>,
  ) {}

  async create(dto: CreateUniSemDto) {
    const result = await this.repo.findOne({
      where: { universityId: dto.universityId, semesterId: dto.semesterId },
    });
    if (result) {
      throw new ConflictException(
        'This University & Semester already connected!',
      );
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll() {
    const [result, total] = await this.repo
      .createQueryBuilder('uniSem')
      .leftJoinAndSelect('uniSem.university', 'university')
      .leftJoinAndSelect('uniSem.semester', 'semester')
      .select([
        'uniSem.id',
        'uniSem.createdAt',

        'university.id',
        'university.name',
        'university.status',

        'semester.id',
        'semester.name',
        'semester.status',
      ])
      .orderBy({ 'uniSem.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(universityId: string) {
    const result = await this.repo
      .createQueryBuilder('uniSem')
      .leftJoinAndSelect('uniSem.university', 'university')
      .leftJoinAndSelect('uniSem.semester', 'semester')
      .select([
        'uniSem.id',
        'uniSem.createdAt',

        'university.id',
        'university.name',
        'university.status',

        'semester.id',
        'semester.name',
        'semester.status',
      ])
      .where('university.id = :id AND semester.status = :status', {
        id: universityId,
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
