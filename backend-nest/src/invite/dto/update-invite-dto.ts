import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsNumber, IsString } from "class-validator";

/**
 * Request DTO for updating invites.
 */
export class UpdateInviteDTO {
/*    constructor(
        public friendlyName: string,
        public validFrom: Date,
        public validTo: Date,
        public maxUses: number,
)*/
    @ApiProperty()
    @IsString()
    friendlyName: string

    @ApiProperty()
    @Type(() => Date)
    @IsDate()
    validFrom : Date

    @ApiProperty()
    @Type(() => Date)
    @IsDate()
    validTo : string

    @ApiProperty()
    @IsNumber()
    maxUses: number



}
