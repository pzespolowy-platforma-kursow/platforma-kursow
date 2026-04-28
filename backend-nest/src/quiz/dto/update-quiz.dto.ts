import { IsBoolean, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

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
}
