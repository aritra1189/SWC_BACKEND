import { SetMetadata } from '@nestjs/common';

export const ContentType = (type: string) => SetMetadata('contentType', type);