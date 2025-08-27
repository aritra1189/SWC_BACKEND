import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserPurchase } from './entities/user-purchase.entity';
import { PaymentStatus, PurchaseType, AccessTypes } from 'src/enum';
import { CreateUserPurchaseDto, UpdateUserPurchaseDto, UserPurchasePaginationDto } from './dto/create-user-purchase.dto';
import { Course } from '../course/entities/course.entity';
import { AudioLecture } from '../audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from '../study-material/entities/study-material.entity';
import { McqTest } from '../mcq-test/entities/mcq-test.entity';

@Injectable()
export class UserPurchaseService {
  constructor(
    @InjectRepository(UserPurchase)
    private readonly repo: Repository<UserPurchase>,
    @InjectRepository(Course)
    private readonly courseRepo: Repository<Course>,
    @InjectRepository(AudioLecture)
    private readonly audioRepo: Repository<AudioLecture>,
    @InjectRepository(StudyMaterial)
    private readonly studyRepo: Repository<StudyMaterial>,
    @InjectRepository(McqTest)
    private readonly mcqRepo: Repository<McqTest>,
  ) { }

  async create(dto: CreateUserPurchaseDto) {
    const obj = Object.assign(dto);
    return this.repo.save(obj);
  }

  async findAll(dto: UserPurchasePaginationDto) {
    const queryBuilder = this.repo.createQueryBuilder('userPurchase')
      .leftJoinAndSelect('userPurchase.user', 'user')
      .leftJoinAndSelect('userPurchase.course', 'course')
      .leftJoinAndSelect('userPurchase.audioLecture', 'audioLecture')
      .leftJoinAndSelect('userPurchase.studyMaterial', 'studyMaterial')
      .leftJoinAndSelect('userPurchase.mcqTest', 'mcqTest')
      .select([
        'userPurchase.id',
        'userPurchase.purchaseType',
        'userPurchase.amount',
        'userPurchase.transactionId',
        'userPurchase.paymentStatus',
        'userPurchase.createdAt',
        'user.id',
        'user.email',
        'course.id',
        'course.name',
        'audioLecture.id',
        'audioLecture.title',
        'studyMaterial.id',
        'studyMaterial.title',
        'mcqTest.id',
        'mcqTest.title'
      ]);

    if (dto.userId) {
      queryBuilder.andWhere('userPurchase.accountId = :userId', { userId: dto.userId });
    }

    if (dto.purchaseType) {
      queryBuilder.andWhere('userPurchase.purchaseType = :purchaseType', { purchaseType: dto.purchaseType });
    }

    if (dto.paymentStatus) {
      queryBuilder.andWhere('userPurchase.paymentStatus = :paymentStatus', { paymentStatus: dto.paymentStatus });
    }

    const [result, total] = await queryBuilder
      .orderBy({ 'userPurchase.createdAt': 'DESC' })
      .skip(dto.offset)
      .take(dto.limit)
      .getManyAndCount();
    return { result, total };
  }

  async findOne(id: string) {
    const result = await this.repo.findOne({
      where: { id },
      relations: ['user', 'course', 'audioLecture', 'studyMaterial', 'mcqTest']
    });
    if (!result) {
      throw new NotFoundException('Purchase not found!');
    }
    return result;
  }

  async update(id: string, dto: UpdateUserPurchaseDto) {
    const result = await this.repo.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Purchase not found!');
    }
    Object.assign(result, dto);
    return this.repo.save(result);
  }

  // async checkUserAccess(userId: string, AccessTypes: PurchaseType, contentId: string): Promise<boolean> {
  //   const purchase = await this.repo.findOne({
  //     where: {
  //       userId,
  //       purchaseType: AccessTypes,
  //       paymentStatus: 'COMPLETED',
  //       ...(AccessTypes === PurchaseType.UNIT && { unitId: contentId }),
  //       ...(AccessTypes === PurchaseType.COURSE && { courseId: contentId }),
  //       ...(AccessTypes === PurchaseType.VIDEO_LECTURE && { videoLectureId: contentId }),
  //       ...(AccessTypes === PurchaseType.AUDIO_LECTURE && { audioLectureId: contentId }),
  //       ...(AccessTypes === PurchaseType.STUDY_MATERIAL && { studyMaterialId: contentId }),
  //       ...(AccessTypes === PurchaseType.MCQ_TEST && { mcqTestId: contentId }),
  //     }
  //   });
  //   return !!purchase;
  // }

  // async getUserPurchases(userId: string) {
  //   return this.repo.find({
  //     where: { userId, paymentStatus: 'COMPLETED' },
  //     relations: ['unit', 'course', 'videoLecture', 'audioLecture', 'studyMaterial', 'mcqTest']
  //   });
  // }

  async findAllByUser(userId: string, paymentStatus?: PaymentStatus) {
    const queryBuilder = this.repo.createQueryBuilder('userPurchase')
      .leftJoinAndSelect('userPurchase.user', 'user')
      .leftJoinAndSelect('userPurchase.course', 'course')
      .leftJoinAndSelect('userPurchase.audioLecture', 'audioLecture')
      .leftJoinAndSelect('userPurchase.studyMaterial', 'studyMaterial')
      .leftJoinAndSelect('userPurchase.mcqTest', 'mcqTest')
      .select([
        'userPurchase.id',
        'userPurchase.purchaseType',
        'userPurchase.amount',
        'userPurchase.transactionId',
        'userPurchase.paymentStatus',
        'userPurchase.createdAt',
        'user.id',
        'user.email',
        'course.id',
        'course.name',
        'audioLecture.id',
        'audioLecture.title',
        'studyMaterial.id',
        'studyMaterial.title',
        'mcqTest.id',
        'mcqTest.title'
      ])
      .where('userPurchase.accountId = :userId', { userId });
    if (paymentStatus) {
      queryBuilder.andWhere('userPurchase.paymentStatus = :paymentStatus', { paymentStatus });
    }

    const [result, total] = await queryBuilder
      .orderBy({ 'userPurchase.createdAt': 'DESC' })
      .getManyAndCount();
    return { result, total };
  }

  async purchaseItem(userId: string, purchaseType: PurchaseType, itemId: string) {
    const existingPurchase = await this.checkExistingPurchase(userId, purchaseType, itemId);
    if (existingPurchase) {
      throw new BadRequestException('Item already purchased');
    }

    const itemDetails = await this.getItemDetails(purchaseType, itemId);
    if (!itemDetails) {
      throw new NotFoundException('Item not found');
    }

    // Create pending purchase record
    const purchase = this.repo.create({
      accountId: userId,
      purchaseType,
      amount: itemDetails.price || 100,
      paymentStatus: PaymentStatus.PENDING,
      transactionId: `TXN_${Date.now()}`,
      ...this.getItemIdField(purchaseType, itemId)
    });

    const savedPurchase = await this.repo.save(purchase);

    return {
      success: true,
      purchaseId: savedPurchase.id,
      message: 'Purchase initiated. Complete payment to access content.',
      itemName: itemDetails.name,
      amount: itemDetails.price || 100,
      requiresPayment: true
    };
  }

  async completePurchase(purchaseId: string, paymentId: string) {
    const purchase = await this.repo.findOne({ where: { id: purchaseId } });
    if (!purchase) {
      throw new NotFoundException('Purchase not found');
    }

    purchase.paymentStatus = PaymentStatus.COMPLETED;
    purchase.transactionId = paymentId;
    await this.repo.save(purchase);

    if (purchase.purchaseType === PurchaseType.COURSE) {
      await this.grantCourseAccess(purchase.accountId, purchase.courseId);
    }

    return {
      success: true,
      message: 'Purchase completed successfully'
    };
  }

  private async grantCourseAccess(userId: string, courseId: string) {
    // Course purchase grants access through the access control logic
    // No need to create individual purchase records
    // Access is checked dynamically in AccessControlService.checkContentAccess
    return { message: 'Course access granted' };
  }

  async checkUserAccess(userId: string, purchaseType: PurchaseType, itemId: string): Promise<boolean> {
    const purchase = await this.repo.findOne({
      where: {
        accountId: userId,
        purchaseType,
        paymentStatus: PaymentStatus.COMPLETED,
        ...this.getItemIdField(purchaseType, itemId)
      }
    });
    return !!purchase;
  }

  private async checkExistingPurchase(userId: string, purchaseType: PurchaseType, itemId: string) {
    return this.repo.findOne({
      where: {
        accountId: userId,
        purchaseType,
        paymentStatus: PaymentStatus.COMPLETED,
        ...this.getItemIdField(purchaseType, itemId)
      }
    });
  }



  private async getItemDetails(purchaseType: PurchaseType, itemId: string) {
    switch (purchaseType) {
      case PurchaseType.COURSE:
        const course = await this.courseRepo.findOne({ where: { id: itemId } });
        return course ? { price: course.price, name: course.name } : null;
      
      case PurchaseType.AUDIO_LECTURE:
        const audio = await this.audioRepo.findOne({ where: { id: itemId } });
        return audio ? { price: audio.price, name: audio.title } : null;
      
      case PurchaseType.STUDY_MATERIAL:
        const study = await this.studyRepo.findOne({ where: { id: itemId } });
        return study ? { price: study.price, name: study.title } : null;
      
      case PurchaseType.MCQ_TEST:
        const mcq = await this.mcqRepo.findOne({ where: { id: itemId } });
        return mcq ? { price: mcq.price, name: mcq.title } : null;
      
      default:
        return null;
    }
  }

  private getItemIdField(purchaseType: PurchaseType, itemId: string) {
    switch (purchaseType) {
      case PurchaseType.COURSE:
        return { courseId: itemId };
      case PurchaseType.AUDIO_LECTURE:
        return { audioLectureId: itemId };
      case PurchaseType.STUDY_MATERIAL:
        return { studyMaterialId: itemId };
      case PurchaseType.MCQ_TEST:
        return { mcqTestId: itemId };
      default:
        return {};
    }
  }
}