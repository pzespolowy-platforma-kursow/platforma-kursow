import { IsEnum, IsString } from 'class-validator';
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
}
