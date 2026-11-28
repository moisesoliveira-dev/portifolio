import { ArrayMaxSize, IsArray, IsBoolean, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';
import type { ProjectInput } from '@portfolio/shared';
import { IMAGE_URL, WEB_URL } from '../common/url-rules';

export class ProjectDto implements ProjectInput {
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'slug: use letras minúsculas, números e hífens' })
  @MaxLength(80)
  slug: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  title: string;

  @IsString()
  @MinLength(5)
  @MaxLength(280)
  summary: string;

  @IsString()
  @MaxLength(8000)
  description: string;

  @IsInt()
  @Min(1990)
  @Max(2100)
  year: number;

  @IsString()
  @MaxLength(100)
  role: string;

  @IsString()
  @MaxLength(60)
  category: string;

  @IsString()
  @MaxLength(40)
  status: string;

  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(40, { each: true })
  stack: string[];

  @Matches(/^#[0-9a-fA-F]{6}$/, { message: 'color: use o formato #rrggbb' })
  color: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== '')
  @Matches(IMAGE_URL, { message: 'coverUrl inválida' })
  coverUrl?: string | null;

  @IsArray()
  @ArrayMaxSize(12)
  @Matches(IMAGE_URL, { each: true, message: 'gallery contém URL inválida' })
  gallery: string[];

  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== '')
  @Matches(WEB_URL, { message: 'liveUrl deve começar com http:// ou https://' })
  liveUrl?: string | null;

  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== '')
  @Matches(WEB_URL, { message: 'repoUrl deve começar com http:// ou https://' })
  repoUrl?: string | null;

  @IsBoolean()
  featured: boolean;

  @IsBoolean()
  published: boolean;
}

export class ReorderDto {
  @IsArray()
  @ArrayMaxSize(500)
  @IsString({ each: true })
  ids: string[];
}
