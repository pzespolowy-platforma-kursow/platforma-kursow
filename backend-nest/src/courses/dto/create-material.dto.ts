import { IsString, IsObject } from 'class-validator';

export class CreateMaterialDto {
  @IsString()
  name: string;

  @IsString()
  type: string;

  @IsObject()
  content: Record<string, any>;
}
