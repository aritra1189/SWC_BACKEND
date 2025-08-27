import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AccessControlService } from './access-control.service';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PurchaseType } from '../enum';
import { Account } from 'src/account/entities/account.entity';

@Controller('access-control')
@UseGuards(AuthGuard('jwt'))
export class AccessControlController {
  constructor(private readonly accessControlService: AccessControlService) {}



  @Get('my-content')
  async getMyAccessibleContent(@CurrentUser() user: Account) {
    return this.accessControlService.getUserAccessibleContent(user.id);
  }




}