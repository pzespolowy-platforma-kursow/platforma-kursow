import { IsInt, IsNotEmpty } from "class-validator";

export class AddTokensDto {
  @IsInt()
  @IsNotEmpty()
  amount: number;
}