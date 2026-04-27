import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsOptional, IsNumber, IsArray } from 'class-validator';
export enum CourseAccess {
  public = 'public',
  partial = 'partial',
  hidden = 'hidden',
}

export class CreateCourseDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsEnum(CourseAccess)
  access: CourseAccess;

  @ApiProperty()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  tokens?: number;

  @ApiProperty()
  @IsOptional()
  @IsString()
  shortDescription?: string;

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
