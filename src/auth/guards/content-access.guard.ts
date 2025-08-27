import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AudioLecture } from 'src/audio-lecture/entities/audio-lecture.entity';
import { StudyMaterial } from 'src/study-material/entities/study-material.entity';
import { McqTest } from 'src/mcq-test/entities/mcq-test.entity';
import { AccessTypes, PurchaseType } from 'src/enum';
import { AccessControlService } from 'src/access-control/access-control.service';

@Injectable()
export class ContentAccessGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private accessControlService: AccessControlService,
    @InjectRepository(AudioLecture)
    private audioRepo: Repository<AudioLecture>,
    @InjectRepository(StudyMaterial)
    private studyRepo: Repository<StudyMaterial>,
    @InjectRepository(McqTest)
    private mcqRepo: Repository<McqTest>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const contentType = this.reflector.get<string>('contentType', context.getHandler());
    
    // For test start, get mcqTestId from request body
    const contentId = request.params.id || request.params.contentId || request.body?.mcqTestId;

    if (!contentType || !contentId) {
      return true;
    }

    const content = await this.getContent(contentType, contentId);
    if (!content) {
      throw new ForbiddenException('Content not found');
    }

    // Videos are always free
    if (contentType === 'video' || content.accessTypes === AccessTypes.FREE) {
      return true;
    }

    if (!user) {
      throw new ForbiddenException('Login required to access paid content');
    }

    // ADMIN and STAFF have access to all content
    if (user.roles === 'ADMIN' || user.roles === 'STAFF') {
      return true;
    }

    // For USER role, check purchases
    if (user.roles === 'USER') {
      const purchaseType = this.getPurchaseType(contentType);
      const hasAccess = await this.accessControlService.checkContentAccess(user.id, purchaseType, contentId);
      
      if (!hasAccess) {
        throw new ForbiddenException('Purchase required to access this content');
      }
    }

    return true;
  }



  private async getContent(contentType: string, contentId: string) {
    switch (contentType) {
      case 'video':
        return { accessTypes: AccessTypes.FREE }; // Videos are always free
      case 'audio':
        return this.audioRepo.findOne({ where: { id: contentId } });
      case 'study':
        return this.studyRepo.findOne({ where: { id: contentId } });
      case 'mcq':
        return this.mcqRepo.findOne({ where: { id: contentId } });
      default:
        return null;
    }
  }

  private getPurchaseType(contentType: string): PurchaseType {
    switch (contentType) {
      case 'audio':
        return PurchaseType.AUDIO_LECTURE;
      case 'study':
        return PurchaseType.STUDY_MATERIAL;
      case 'mcq':
        return PurchaseType.MCQ_TEST;
      default:
        throw new Error('Invalid content type');
    }
  }
}