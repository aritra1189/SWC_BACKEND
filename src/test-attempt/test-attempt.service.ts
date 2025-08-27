import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TestAttempt } from './entities/test-attempt.entity';
import { TestAnswer } from 'src/test-answer/entities/test-answer.entity';
import { Question } from 'src/question/entities/question.entity';
import { QuestionOption } from 'src/question-option/entities/question-option.entity';
import { McqTest } from 'src/mcq-test/entities/mcq-test.entity';
import { AttemptStatus } from 'src/enum';
import { CreateTestAttemptDto, SaveAnswerDto, TestAttemptPaginationDto } from './dto/create-test-attempt.dto';

@Injectable()
export class TestAttemptService {
  constructor(
    @InjectRepository(TestAttempt)
    private readonly repo: Repository<TestAttempt>,
    @InjectRepository(TestAnswer)
    private readonly answerRepo: Repository<TestAnswer>,
    @InjectRepository(Question)
    private readonly questionRepo: Repository<Question>,
    @InjectRepository(QuestionOption)
    private readonly optionRepo: Repository<QuestionOption>,
    @InjectRepository(McqTest)
    private readonly mcqTestRepo: Repository<McqTest>,
  ) { }

  async startTest(dto: CreateTestAttemptDto) {
    const mcqTest = await this.mcqTestRepo.findOne({ where: { id: dto.mcqTestId } });
    if (!mcqTest) {
      throw new NotFoundException('MCQ Test not found');
    }

    let attempt = await this.repo.findOne({
      where: {
        userId: dto.userId,
        mcqTestId: dto.mcqTestId,
        status: AttemptStatus.IN_PROGRESS
      }
    });

    if (!attempt) {
      const totalQuestions = await this.questionRepo.count({
        where: { mcqTestId: dto.mcqTestId }
      });

      attempt = this.repo.create({
        ...dto,
        totalQuestions,
        status: AttemptStatus.IN_PROGRESS,
      });
      attempt = await this.repo.save(attempt);
    }

    return {
      attemptId: attempt.id,
      testTitle: mcqTest.title,
      totalQuestions: attempt.totalQuestions,
      message: 'Test started successfully. Use /question/1 to get first question'
    };
  }

  async getQuestionByNumber(attemptId: string, questionNumber: number) {
    const attempt = await this.repo.findOne({ where: { id: attemptId } });
    if (!attempt || attempt.status !== AttemptStatus.IN_PROGRESS) {
      throw new BadRequestException('Invalid test attempt');
    }

    const questions = await this.questionRepo.find({
      where: { mcqTestId: attempt.mcqTestId },
      relations: ['options'],
      order: { createdAt: 'ASC' }
    });

    if (questionNumber < 1 || questionNumber > questions.length) {
      throw new BadRequestException('Invalid question number');
    }

    const question = questions[questionNumber - 1];
    const existingAnswer = await this.answerRepo.findOne({
      where: { testAttemptId: attemptId, questionId: question.id }
    });

    const answeredCount = await this.answerRepo.count({
      where: { testAttemptId: attemptId }
    });

    return {
      questionNumber,
      totalQuestions: questions.length,
      answeredQuestions: answeredCount,
      question: {
        id: question.id,
        questionText: question.questionText,
        questionType: question.questionType,
        marks: question.marks,
        options: question.options
          .sort((a, b) => Number(a.optionOrder) - Number(b.optionOrder))
          .map(opt => ({
            id: opt.id,
            optionText: opt.optionText,
            optionImage: opt.optionImage,
            optionOrder: opt.optionOrder
          }))
      },
      selectedOptionId: existingAnswer?.selectedOptionId || null,
      navigation: {
        hasPrevious: questionNumber > 1,
        hasNext: questionNumber < questions.length,
        canSubmit: answeredCount >= questions.length
      }
    };
  }

  async saveAnswerAndGetNext(attemptId: string, dto: SaveAnswerDto) {
    const attempt = await this.repo.findOne({ where: { id: attemptId } });
    if (!attempt || attempt.status !== AttemptStatus.IN_PROGRESS) {
      throw new BadRequestException('Invalid test attempt');
    }

    // Save answer to table
    let answer = await this.answerRepo.findOne({
      where: { testAttemptId: attemptId, questionId: dto.questionId }
    });

    if (answer) {
      answer.selectedOptionId = dto.selectedOptionId;
    } else {
      answer = this.answerRepo.create({
        testAttemptId: attemptId,
        questionId: dto.questionId,
        selectedOptionId: dto.selectedOptionId,
      });
    }

    await this.answerRepo.save(answer);

    // Get current question info
    const questions = await this.questionRepo.find({
      where: { mcqTestId: attempt.mcqTestId },
      order: { createdAt: 'ASC' }
    });

    const currentQuestionIndex = questions.findIndex(q => q.id === dto.questionId);
    const currentQuestionNumber = currentQuestionIndex + 1;
    const nextQuestionNumber = currentQuestionNumber + 1;
    const answeredCount = await this.answerRepo.count({ where: { testAttemptId: attemptId } });

    const response: any = {
      success: true,
      message: 'Answer saved successfully',
      currentQuestion: currentQuestionNumber,
      totalQuestions: questions.length,
      answeredQuestions: answeredCount,
      navigation: {
        hasPrevious: currentQuestionNumber > 1,
        hasNext: currentQuestionNumber < questions.length,
        canSubmit: answeredCount >= questions.length
      }
    };

    if (nextQuestionNumber <= questions.length) {
      response.nextQuestion = {
        number: nextQuestionNumber,
        url: `/test-attempt/${attemptId}/question/${nextQuestionNumber}`
      };
    }

    return response;
  }

  async submitTest(attemptId: string) {
    const attempt = await this.repo.findOne({ where: { id: attemptId } });
    if (!attempt) {
      throw new NotFoundException('Test attempt not found');
    }

    if (attempt.status !== AttemptStatus.IN_PROGRESS) {
      throw new BadRequestException('Test already submitted');
    }

    const questions = await this.questionRepo.find({
      where: { mcqTestId: attempt.mcqTestId },
      relations: ['options']
    });

    let totalMarks = 0;
    let obtainedMarks = 0;
    let totalCorrect = 0;
    let totalWrong = 0;

    for (const question of questions) {
      totalMarks += Number(question.marks);

      const answer = await this.answerRepo.findOne({
        where: { testAttemptId: attemptId, questionId: question.id }
      });

      if (answer?.selectedOptionId) {
        const correctOption = question.options.find(opt => opt.isCorrect);
        if (correctOption && correctOption.id === answer.selectedOptionId) {
          obtainedMarks += Number(question.marks);
          totalCorrect++;
        } else {
          totalWrong++;
        }
      } else {
        totalWrong++;
      }
    }

    const score = totalMarks > 0 ? (obtainedMarks / totalMarks) * 100 : 0;

    attempt.submittedAt = new Date();
    attempt.status = AttemptStatus.COMPLETED;
    attempt.totalMarks = totalMarks;
    attempt.obtainedMarks = obtainedMarks;
    attempt.totalCorrect = totalCorrect;
    attempt.totalWrong = totalWrong;
    attempt.score = score;

    await this.repo.save(attempt);
    return attempt;
  }

  async getDetailedTestResults(attemptId: string, userId: string) {
    return this.repo.createQueryBuilder('attempt')
      .leftJoin('attempt.mcqTest', 'test')
      .leftJoin('attempt.answers', 'answers')
      .leftJoin('answers.question', 'question')
      .leftJoin('question.options', 'options')
      .select([
        'attempt.id',
        'attempt.totalQuestions',
        'attempt.totalCorrect',
        'attempt.totalWrong',
        'attempt.totalMarks',
        'attempt.obtainedMarks',
        'attempt.score',
        'attempt.submittedAt',
        'test.id',
        'test.title',
        'answers.id',
        'answers.questionId',
        'answers.selectedOptionId',
        'question.id',
        'question.questionText',
        'question.marks',
        'question.explanation',
        'options.id',
        'options.optionText',
        'options.isCorrect',
        'options.optionOrder'
      ])
      .where('attempt.id = :attemptId', { attemptId })
      .andWhere('attempt.userId = :userId', { userId })
      .andWhere('attempt.status = :status', { status: AttemptStatus.COMPLETED })
      .getOne();
  }

  async getMyTestResults(testId: string, userId: string) {
    return this.repo.createQueryBuilder('attempt')
      .leftJoin('attempt.mcqTest', 'test')
      .select([
        'attempt.id', 
        'attempt.totalQuestions', 
        'attempt.totalCorrect', 
        'attempt.totalWrong',
        'attempt.totalMarks', 
        'attempt.obtainedMarks', 
        'attempt.score', 
        'attempt.submittedAt',
        'test.id', 
        'test.title'
      ])
      .where('attempt.mcqTestId = :testId', { testId })
      .andWhere('attempt.userId = :userId', { userId })
      .andWhere('attempt.status = :status', { status: AttemptStatus.COMPLETED })
      .orderBy('attempt.submittedAt', 'DESC')
      .getMany();
  }

  private buildQuery(dto: TestAttemptPaginationDto) {
    const queryBuilder = this.repo.createQueryBuilder('testAttempt')
      .leftJoinAndSelect('testAttempt.user', 'user')
      .leftJoinAndSelect('testAttempt.mcqTest', 'mcqTest')
      .select([
        'testAttempt.id',
        'testAttempt.submittedAt',
        'testAttempt.totalMarks',
        'testAttempt.obtainedMarks',
        'testAttempt.score',
        'testAttempt.status',
        'testAttempt.createdAt',
        'user.id',
        'user.email',
        'mcqTest.id',
        'mcqTest.title'
      ]);

    if (dto.userId) {
      queryBuilder.andWhere('testAttempt.userId = :userId', { userId: dto.userId });
    }

    if (dto.mcqTestId) {
      queryBuilder.andWhere('testAttempt.mcqTestId = :mcqTestId', { mcqTestId: dto.mcqTestId });
    }

    if (dto.status) {
      queryBuilder.andWhere('testAttempt.status = :status', { status: dto.status });
    }

    return queryBuilder;
  }

  async findAll(dto: TestAttemptPaginationDto) {
    const queryBuilder = this.buildQuery(dto);
    const [result, total] = await queryBuilder
      .orderBy({ 'testAttempt.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findOne(id: string) {
    const result = await this.repo.findOne({
      where: { id },
      relations: ['user', 'mcqTest']
    });
    if (!result) {
      throw new NotFoundException('Test attempt not found');
    }
    return result;
  }

  async findByUser(dto: TestAttemptPaginationDto) {
    const queryBuilder = this.buildQuery(dto);
    const [result, total] = await queryBuilder
      .orderBy({ 'testAttempt.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }
}