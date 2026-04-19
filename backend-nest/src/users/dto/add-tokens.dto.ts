import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";



export class AddTokensDto {
  @IsNumber() 
  @IsNotEmpty() 
  amount: number;
}