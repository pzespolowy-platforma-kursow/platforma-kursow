import { IsObject } from 'class-validator';

export class CreateMaterialPageDto {
  @IsObject()
  content: Record<string, any>;
}
