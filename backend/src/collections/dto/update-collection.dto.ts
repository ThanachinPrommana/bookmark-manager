import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class UpdateCollectionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;
}
