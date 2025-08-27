import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateDegreeUniversityDto } from './dto/create-degree-university.dto';
import { UpdateDegreeUniversityDto } from './dto/update-degree-university.dto';
import { DegreeUniversity } from './entities/degree-university.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DefaultStatus } from 'src/enum';

@Injectable()
export class DegreeUniversityService {
  constructor(
    @InjectRepository(DegreeUniversity)
    private readonly repo: Repository<DegreeUniversity>,
  ) {}

  async create(dto: CreateDegreeUniversityDto) {
    const result = await this.repo.findOne({
      where: { degreeId: dto.degreeId, universityId: dto.universityId },
    });
    if (result) {
      throw new ConflictException(
        'This Degree & University already connected!',
      );
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll() {
    const [result, total] = await this.repo
      .createQueryBuilder('degreeUniversity')
      .leftJoinAndSelect('degreeUniversity.degree', 'degree')
      .leftJoinAndSelect('degreeUniversity.university', 'university')
      .select([
        'degreeUniversity.id',
        'degreeUniversity.createdAt',

        'degree.id',
        'degree.name',
        'degree.status',

        'university.id',
        'university.name',
        'university.icon',
        'university.status',
      ])
      .orderBy({ 'degreeUniversity.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async findByUser(degreeId: string) {
    const result = await this.repo
      .createQueryBuilder('degreeUniversity')
      .leftJoinAndSelect('degreeUniversity.degree', 'degree')
      .leftJoinAndSelect('degreeUniversity.university', 'university')
      .select([
        'degreeUniversity.id',
        'degreeUniversity.createdAt',

        'degree.id',
        'degree.name',
        'degree.status',

        'university.id',
        'university.name',
        'university.icon',
        'university.status',
      ])
      .where('degree.id = :id AND university.status = :status', {
        id: degreeId,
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
