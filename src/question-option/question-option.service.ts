import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QuestionOption } from './entities/question-option.entity';
import { join } from 'path';
import { unlink } from 'fs/promises';

@Injectable()
export class QuestionOptionService {
  constructor(
    @InjectRepository(QuestionOption)
    private readonly repo: Repository<QuestionOption>,
  ) { }

  async findOne(id: string) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Question option not found!');
    }
    return result;
  }


  async image(image: string, result: QuestionOption) {
    if (result.optionImagePath) {
      const oldPath = join(__dirname, '..', '..', result.optionImagePath);
      try {
        await unlink(oldPath);
      } catch (err) {
        console.warn(`Failed to delete old image: ${oldPath}`, err.message);
      }
    }
    const obj = Object.assign(result, {
      optionImage: process.env.SWC_CDN_LINK + image,
      optionImagePath: image,
    });
    return this.repo.save(obj);
  }

}