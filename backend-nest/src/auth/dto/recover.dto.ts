import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class RecoverDTO{
    @ApiProperty()
    @IsEmail()
    email: string;
}