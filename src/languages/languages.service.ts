import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DefaultStatusPaginationDto } from 'src/common/dto/default-status-pagination.dto';
import { DefaultStatus } from 'src/enum';
import { Like, Repository } from 'typeorm';
import { LanguageDto, PaginationDto, StatusDto } from './dto/language.dto';
import { Language } from './entities/language.entity';
import { CommonPaginationDto } from 'src/common/dto/common-pagination.dto';

@Injectable()
export class LanguagesService {
  constructor(
    @InjectRepository(Language) private readonly repo: Repository<Language>,
  ) {}

  async create(dto: LanguageDto) {
    const result = await this.repo.findOne({
      where: { name: dto.name },
    });
    if (result) {
      throw new ConflictException('Language already exists!');
    }
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async find(dto: CommonPaginationDto) {
    const keyword = dto.keyword || '';
    const [result, total] = await this.repo.findAndCount({
      where: {
        name: Like('%' + keyword + '%'),
      },
      order: { name: 'ASC' },
      take: dto.limit,
      skip: dto.offset,
    });
    return { result, total };
  }
  
  async findByUser() {
    const [result, total] = await this.repo.findAndCount({
      order: { name: 'ASC' },
    });
    return { result, total };
  }

  async remove(id: string) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Language not found!');
    }
    return this.repo.remove(result);
  }
}
