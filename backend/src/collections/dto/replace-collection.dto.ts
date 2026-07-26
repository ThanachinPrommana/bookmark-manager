import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

/** ใช้กับ PUT /collections/:id (replace all fields) */
export class ReplaceCollectionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;
}
