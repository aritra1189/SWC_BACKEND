import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AccessControlService } from '../../access-control/access-control.service';
import { PurchaseType } from '../../enum';

@Injectable()
export class ContentPurchaseGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private accessControlService: AccessControlService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    const contentType = request.params.contentType as PurchaseType;
    const contentId = request.params.contentId || request.params.id;

    if (!contentType || !contentId) {
      return true; // Skip check if no content specified
    }

    const hasAccess = await this.accessControlService.checkContentAccess(
      user.id,
      contentType,
      contentId
    );

    if (!hasAccess) {
      throw new ForbiddenException('Purchase required to access this content');
    }

    return true;
  }
}