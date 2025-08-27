import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserPurchase } from '../user-purchase/entities/user-purchase.entity';
import { AudioLecture } from '../audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from '../study-material/entities/study-material.entity';
import { McqTest } from '../mcq-test/entities/mcq-test.entity';
import { PaymentStatus, PurchaseType, AccessTypes } from '../enum';

@Injectable()
export class AccessControlService {
  constructor(
    @InjectRepository(UserPurchase)
    private purchaseRepo: Repository<UserPurchase>,
    @InjectRepository(AudioLecture)
    private audioRepo: Repository<AudioLecture>,
    @InjectRepository(StudyMaterial)
    private studyRepo: Repository<StudyMaterial>,
    @InjectRepository(McqTest)
    private mcqRepo: Repository<McqTest>,
  ) {}

  async checkContentAccess(accountId: string, contentType: PurchaseType, contentId: string): Promise<boolean> {
    const content = await this.getContent(contentType, contentId);
    if (content?.accessTypes === AccessTypes.FREE) {
      return true;
    }
    
    // Check direct purchase
    const directPurchase = await this.purchaseRepo.findOne({
      where: {
        accountId,
        paymentStatus: PaymentStatus.COMPLETED,
        ...this.getContentField(contentType, contentId)
      }
    });

    if (directPurchase) return true;

    // Check course purchase access
    const coursePurchases = await this.purchaseRepo.find({
      where: {
        accountId,
        purchaseType: PurchaseType.COURSE,
        paymentStatus: PaymentStatus.COMPLETED
      }
    });

    for (const coursePurchase of coursePurchases) {
      const hasAccessThroughCourse = await this.checkCourseContentAccess(coursePurchase.courseId, contentType, contentId);
      if (hasAccessThroughCourse) return true;
    }

    return false;
  }

  private async checkCourseContentAccess(courseId: string, contentType: PurchaseType, contentId: string): Promise<boolean> {
    // This would need Course entity with units relation
    // For now, return false - implement when Course entity is available
    return false;
  }

  async getUserAccessibleContent(accountId: string) {
    const purchases = await this.purchaseRepo.find({
      where: { accountId, paymentStatus: PaymentStatus.COMPLETED },
      relations: ['course', 'audioLecture', 'studyMaterial', 'mcqTest']
    });

    const accessibleContent = {
      courses: [],
      audioLectures: [],
      studyMaterials: [],
      mcqTests: []
    };

    for (const purchase of purchases) {
      if (purchase.course) {
        accessibleContent.courses.push(purchase.course);
      }
      
      if (purchase.audioLecture) accessibleContent.audioLectures.push(purchase.audioLecture);
      if (purchase.studyMaterial) accessibleContent.studyMaterials.push(purchase.studyMaterial);
      if (purchase.mcqTest) accessibleContent.mcqTests.push(purchase.mcqTest);
    }

    // Add free content
    const freeContent = await this.getFreeContent();
    accessibleContent.audioLectures.push(...freeContent.audioLectures);
    accessibleContent.studyMaterials.push(...freeContent.studyMaterials);
    accessibleContent.mcqTests.push(...freeContent.mcqTests);

    return accessibleContent;
  }





  private async getContent(contentType: PurchaseType, contentId: string) {
    switch (contentType) {
      case PurchaseType.AUDIO_LECTURE:
        return this.audioRepo.findOne({ where: { id: contentId } });
      case PurchaseType.STUDY_MATERIAL:
        return this.studyRepo.findOne({ where: { id: contentId } });
      case PurchaseType.MCQ_TEST:
        return this.mcqRepo.findOne({ where: { id: contentId } });
      default:
        return null;
    }
  }

  private getContentField(contentType: PurchaseType, contentId: string) {
    switch (contentType) {
      case PurchaseType.COURSE:
        return { courseId: contentId };
      case PurchaseType.AUDIO_LECTURE:
        return { audioLectureId: contentId };
      case PurchaseType.STUDY_MATERIAL:
        return { studyMaterialId: contentId };
      case PurchaseType.MCQ_TEST:
        return { mcqTestId: contentId };
      default:
        return {};
    }
  }



  private async getFreeContent() {
    const [audioLectures, studyMaterials, mcqTests] = await Promise.all([
      this.audioRepo.find({ where: { accessTypes: AccessTypes.FREE } }),
      this.studyRepo.find({ where: { accessTypes: AccessTypes.FREE } }),
      this.mcqRepo.find({ where: { accessTypes: AccessTypes.FREE } })
    ]);

    return { audioLectures, studyMaterials, mcqTests };
  }
}