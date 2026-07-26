import { IsString, IsNotEmpty, IsUrl, IsOptional } from 'class-validator';

/** ใช้กับ PUT /bookmarks/:id (replace all fields) */
export class ReplaceBookmarkDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  @IsUrl()
  url: string;

  @IsString()
  @IsOptional()
  collectionId?: string;
}
