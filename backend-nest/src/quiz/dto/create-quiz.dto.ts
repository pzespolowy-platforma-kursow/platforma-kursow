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

export class CreateQuizAnswerDto {
    @ApiProperty()
    @IsString()
    text!: string;

    @ApiProperty()
    @IsBoolean()
    isCorrect!: boolean;
}

export class CreateQuizQuestionDto {
    @ApiProperty()
    @IsString()
    @IsOptional()
    text?: string;

    @ApiProperty()
    @IsNumber()
    awardedPoints!: number;

    @ApiProperty()
    @IsBoolean()
    @IsOptional()
    isMultipleChoice?: boolean;

    @ApiProperty()
    @IsBoolean()
    @IsOptional()
    multipleChoiceAwardPartiallyCorrect?: boolean;

    @ApiProperty({ type: [CreateQuizAnswerDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateQuizAnswerDto)
    answers!: CreateQuizAnswerDto[];
}

export class CreateQuizDto {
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

    @ApiProperty({ type: [CreateQuizQuestionDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateQuizQuestionDto)
    questions!: CreateQuizQuestionDto[];
}
