import {
    IsBoolean,
    IsNumber,
    IsOptional,
    ValidateNested,
    IsArray,
    IsString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateQuizAnswerDto {
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    id: number = -1;

    @ApiProperty()
    @IsString()
    @IsOptional()
    text?: string;

    @ApiProperty()
    @IsBoolean()
    @IsOptional()
    isCorrect?: boolean;

    @ApiProperty()
    @IsOptional()
    @IsBoolean()
    destroy: boolean = false;
}

export class UpdateQuizQuestionDto {
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    id: number = -1;

    @ApiProperty()
    @IsString()
    @IsOptional()
    text?: string;

    @ApiProperty()
    @IsNumber()
    @IsOptional()
    awardedPoints?: number;

    @ApiProperty()
    @IsBoolean()
    @IsOptional()
    isMultipleChoice?: boolean;

    @ApiProperty()
    @IsBoolean()
    @IsOptional()
    multipleChoiceAwardPartiallyCorrect?: boolean;

    @ApiProperty({ type: [UpdateQuizAnswerDto] })
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => UpdateQuizAnswerDto)
    answers: UpdateQuizAnswerDto[] = [];

    @ApiProperty()
    @IsBoolean()
    @IsOptional()
    destroy: boolean = false;
}

export class UpdateQuizDto {
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    minimumPointsRequired?: number;

    @ApiProperty()
    @IsNumber()
    @IsOptional()
    minimumPercentageRequired?: number;

    @ApiProperty()
    @IsBoolean()
    @IsOptional()
    isPercentageMode?: boolean;

    @ApiProperty({ type: [UpdateQuizQuestionDto] })
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => UpdateQuizQuestionDto)
    questions: UpdateQuizQuestionDto[] = [];
}
