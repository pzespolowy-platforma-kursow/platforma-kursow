import { IsEnum, IsString, IsOptional } from 'class-validator';
export enum CourseAccess {
  public = 'public',
  partial = 'partial',
  hidden = 'hidden',
}

export class CreateCourseDto {
  @IsString()
  name: string;

  @IsEnum(CourseAccess)
  access: CourseAccess;

  @IsOptional()
  @IsString()
  description?: string;
}
