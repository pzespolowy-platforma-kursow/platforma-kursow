import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateQuizAnswerDto {
    @ApiProperty()
    @IsString()
    @IsOptional()
    text?: string;

    @ApiProperty()
    @IsBoolean()
    @IsOptional()
    isCorrect?: boolean;
}

export class UpdateQuizQuestionDto {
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
}
