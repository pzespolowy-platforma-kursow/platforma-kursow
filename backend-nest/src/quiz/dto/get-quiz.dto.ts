import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class QuizAnswerResponseDto {
    @ApiProperty()
    id!: number;

    @ApiProperty()
    text!: string;

    @ApiProperty()
    isCorrect!: boolean;
}

export class QuizQuestionResponseDto {
    @ApiProperty()
    id!: number;

    @ApiProperty()
    text!: string;

    @ApiProperty()
    awardedPoints!: number;

    @ApiProperty()
    isMultipleChoice!: boolean;

    @ApiProperty()
    multipleChoiceAwardPartiallyCorrect!: boolean;

    @ApiProperty({ type: [QuizAnswerResponseDto] })
    answers!: QuizAnswerResponseDto[];
}

export class GetQuizDto {

    @ApiProperty()
    id!: number;

    @ApiProperty({ nullable: true })
    @IsOptional()
    minimumPointsRequired!: number | null;

    @ApiProperty({ nullable: true })
    minimumPercentageRequired!: number | null;

    @ApiProperty()
    isPercentageMode!: boolean;

    @ApiProperty({ type: [QuizQuestionResponseDto] })
    questions!: QuizQuestionResponseDto[];
}
