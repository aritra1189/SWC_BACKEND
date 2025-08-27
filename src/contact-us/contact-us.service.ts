import { Injectable } from '@nestjs/common';
import { CreateContactUsDto } from './dto/create-contact-us.dto';
import { UpdateContactUsDto } from './dto/update-contact-us.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ContactUs } from './entities/contact-us.entity';
import { Brackets, Like, Repository } from 'typeorm';
import { CommonPaginationDto } from 'src/common/dto/common-pagination.dto';

@Injectable()
export class ContactUsService {
  constructor(
    @InjectRepository(ContactUs) private readonly repo: Repository<ContactUs>,
  ) {}

  async create(dto: CreateContactUsDto) {
    const obj = Object.create(dto);
    return this.repo.save(obj);
  }

  // async findAll(dto: CommonPaginationDto) {
  //   const keyword = dto.keyword || '';
  //   const [result, total] = await this.repo.findAndCount({
  //     take: dto.limit,
  //     skip: dto.offset,
  //     where: {
  //       query: Like('%' + keyword + '%'),
  //     },
  //   });
  //   return { result, total };
  // }

  async findAll(dto: CommonPaginationDto) {
    const keyword = dto.keyword || '';
    const query = await this.repo
      .createQueryBuilder('contactUs')
      .leftJoinAndSelect('contactUs.account', 'account')
      .leftJoinAndSelect('account.userDetail', 'userDetail')
      .select([
        'contactUs.id',
        'contactUs.query',
        'contactUs.createdAt',

        'account.id',
        'account.email',

        'userDetail.id',
        'userDetail.name',
        'userDetail.mobileNumber',
      ]);
    if (keyword && keyword.length > 0) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where(
            'contactUs.query LIKE :keyword OR userDetail.mobileNumber LIKE :keyword OR userDetail.name LIKE :keyword',
            {
              keyword: '%' + keyword + '%',
            },
          );
        }),
      );
    }

    const [result, total] = await query
      .orderBy({ 'contactUs.createdAt': 'DESC' })
      .take(dto.limit)
      .skip(dto.offset)
      .getManyAndCount();

    return { result, total };
  }
}
