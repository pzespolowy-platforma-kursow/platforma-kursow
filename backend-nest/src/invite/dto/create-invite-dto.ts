import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsNumber, IsOptional, IsString } from "class-validator";

/**
 * Request DTO for creating invites.
 */
export class CreateInviteDTO {

    @ApiProperty()
    @IsString()
    friendlyName: string

    @ApiProperty()
    @IsString()
    @IsOptional()
    code?: string
    
    @ApiProperty()
    @IsNumber()
    courseId: number

    @ApiProperty()
    @Type(() => Date)
    @IsDate()
    validFrom: Date

    @ApiProperty()
    @Type(() => Date)
    @IsDate()
    validTo: Date

    @ApiProperty()
    @IsNumber()
    maxUses: number


}
