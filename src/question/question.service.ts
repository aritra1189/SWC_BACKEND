import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Question } from './entities/question.entity';
import { QuestionOption } from 'src/question-option/entities/question-option.entity';
import { CreateQuestionDto, UpdateQuestionDto, QuestionPaginationDto, QuestionFilterDto, AddPreviousQuestionDto } from './dto/create-question.dto';

@Injectable()
export class QuestionService {
  constructor(
    @InjectRepository(Question)
    private readonly repo: Repository<Question>,
    @InjectRepository(QuestionOption)
    private readonly optionRepo: Repository<QuestionOption>,
  ) { }

  async create(dto: CreateQuestionDto) {
    const { options, ...questionData } = dto;
    const question = await this.repo.save(questionData);

    if (options && options.length > 0) {
      const optionEntities = options.map((option, index) => ({
        ...option,
        questionId: question.id,
        optionOrder: option.optionOrder || String.fromCharCode(65 + index) // A, B, C, D
      }));
      await this.optionRepo.save(optionEntities);
    }

    return this.findOne(question.id);
  }

  async addPreviousQuestion(dto: AddPreviousQuestionDto) {
    const existingQuestion = await this.repo.findOne({
      where: { id: dto.questionId },
      relations: ['options']
    });

    if (!existingQuestion) {
      throw new NotFoundException('Question not found');
    }

    const { id, createdAt, updatedAt, ...questionData } = existingQuestion;
    const newQuestion = await this.repo.save({
      ...questionData,
      mcqTestId: dto.mcqTestId
    });

    if (existingQuestion.options && existingQuestion.options.length > 0) {
      const optionEntities = existingQuestion.options.map(option => ({
        optionText: option.optionText,
        optionImage: option.optionImage,
        isCorrect: option.isCorrect,
        optionOrder: option.optionOrder,
        questionId: newQuestion.id
      }));
      await this.optionRepo.save(optionEntities);
    }

    return this.findOne(newQuestion.id);
  }

  private buildQuery(dto: QuestionPaginationDto) {
    const queryBuilder = this.repo.createQueryBuilder('question')
      .leftJoinAndSelect('question.options', 'options')
      .leftJoinAndSelect('question.mcqTest', 'mcqTest')
      .select([
        'question.id',
        'question.questionText',
        'question.questionType',
        'question.explanation',
        'question.explanationImage',
        'question.marks',
        'question.status',
        'question.createdAt',
        'options.id',
        'options.optionText',
        'options.optionImage',
        'options.isCorrect',
        'options.optionOrder',
        'mcqTest.id',
        'mcqTest.title'
      ]);

    if (dto.mcqTestId) {
      queryBuilder.andWhere('question.mcqTestId = :mcqTestId', { mcqTestId: dto.mcqTestId });
    }

    if (dto.questionType) {
      queryBuilder.andWhere('question.questionType = :questionType', { questionType: dto.questionType });
    }

    return queryBuilder;
  }

  async findAll(dto: QuestionPaginationDto) {
    const queryBuilder = this.buildQuery(dto);
    const [result, total] = await queryBuilder
      .orderBy({ 'question.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findByFilters(dto: QuestionFilterDto) {
    const queryBuilder = this.repo.createQueryBuilder('question')
      .leftJoinAndSelect('question.options', 'options')
      .leftJoinAndSelect('question.mcqTest', 'mcqTest')
      .leftJoinAndSelect('mcqTest.unit', 'unit')
      .leftJoinAndSelect('unit.subject', 'subject')
      .leftJoinAndSelect('subject.semester', 'semester')
      .leftJoinAndSelect('subject.grade', 'grade')
      .leftJoinAndSelect('subject.stream', 'stream')
      .leftJoinAndSelect('subject.degree', 'degree')
      .leftJoinAndSelect('subject.university', 'university')
      .leftJoinAndSelect('subject.subMaster', 'subMaster')
      .leftJoinAndSelect('subject.exam', 'exam')
      .leftJoinAndSelect('subject.examType', 'examType')
      .select([
        'question.id',
        'question.questionText',
        'question.questionType',
        'question.explanation',
        'question.marks',
        'question.createdAt',
        'options.id',
        'options.optionText',
        'options.isCorrect',
        'options.optionOrder',
        'mcqTest.id',
        'mcqTest.title',
        'unit.id',
        'unit.name',
        'subject.id',
        'semester.id',
        'grade.id',
        'stream.id',
        'degree.id',
        'university.id',
        'subMaster.id',
        'exam.id',
        'examType.id'
      ]);

    if (dto.semesterId) {
      queryBuilder.andWhere('subject.semesterId = :semesterId', { semesterId: dto.semesterId });
    }
    if (dto.gradeId) {
      queryBuilder.andWhere('subject.gradeId = :gradeId', { gradeId: dto.gradeId });
    }
    if (dto.streamId) {
      queryBuilder.andWhere('subject.streamId = :streamId', { streamId: dto.streamId });
    }
    if (dto.degreeId) {
      queryBuilder.andWhere('subject.degreeId = :degreeId', { degreeId: dto.degreeId });
    }
    if (dto.universityId) {
      queryBuilder.andWhere('subject.universityId = :universityId', { universityId: dto.universityId });
    }
    if (dto.masterSubId) {
      queryBuilder.andWhere('subject.subMasterId = :masterSubId', { masterSubId: dto.masterSubId });
    }
    if (dto.examId) {
      queryBuilder.andWhere('subject.examId = :examId', { examId: dto.examId });
    }
    if (dto.examTypeId) {
      queryBuilder.andWhere('subject.examTypeId = :examTypeId', { examTypeId: dto.examTypeId });
    }
    if (dto.subjectId) {
      queryBuilder.andWhere('subject.id = :subjectId', { subjectId: dto.subjectId });
    }
    if (dto.unitId) {
      queryBuilder.andWhere('unit.id = :unitId', { unitId: dto.unitId });
    }
    if (dto.questionType) {
      queryBuilder.andWhere('question.questionType = :questionType', { questionType: dto.questionType });
    }
    if (dto.keyword) {
      queryBuilder.andWhere('question.questionText ILIKE :keyword', { keyword: `%${dto.keyword}%` });
    }

    const [result, total] = await queryBuilder
      .orderBy({ 'question.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();

    return { result, total };
  }

  async findOne(id: string) {
    const result = await this.repo.findOne({
      where: { id },
      relations: ['options', 'mcqTest']
    });
    if (!result) {
      throw new NotFoundException('Question not found');
    }
    return result;
  }

  async update(id: string, dto: UpdateQuestionDto) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Question not found');
    }
    Object.assign(result, dto);
    return this.repo.save(result);
  }

  async findByUser(dto: QuestionPaginationDto) {
    const queryBuilder = this.buildQuery(dto);
    const [result, total] = await queryBuilder
      .orderBy({ 'question.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }



}