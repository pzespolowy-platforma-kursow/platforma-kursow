import { IsString } from 'class-validator';

export class UpdateCourseDescriptionDto {
  @IsString()
  description: string;
}
