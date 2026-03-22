import { ApiProperty } from '@nestjs/swagger';
import { IsObject } from 'class-validator';

export class CreateMaterialPageDto {
  @ApiProperty()
  @IsObject()
  content: Record<string, any>;
}
