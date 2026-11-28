import { Body, Controller, Get, Injectable, Module, NotFoundException, Put, UseGuards } from '@nestjs/common';
import type { Experience, Link, ProfileInput } from '@portfolio/shared';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsOptional, IsString, Matches, MaxLength, MinLength, ValidateIf, ValidateNested } from 'class-validator';
import { AuthGuard } from '../auth/auth.guard';
import { IMAGE_URL, LINK_URL } from '../common/url-rules';
import { PrismaService } from '../prisma.service';

class LinkDto implements Link {
  @IsString()
  @MinLength(1)
  @MaxLength(40)
  label: string;

  @Matches(LINK_URL, { message: 'link deve começar com http://, https:// ou mailto:' })
  url: string;
}

class ExperienceDto implements Experience {
  @IsString()
  @MaxLength(60)
  period: string;

  @IsString()
  @MaxLength(100)
  title: string;

  @IsString()
  @MaxLength(100)
  company: string;

  @IsString()
  @MaxLength(1000)
  description: string;
}

class ProfileDto implements ProfileInput {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name: string;

  @IsString()
  @MaxLength(100)
  role: string;

  @IsString()
  @MaxLength(200)
  headline: string;

  @IsString()
  @MaxLength(400)
  shortBio: string;

  @IsString()
  @MaxLength(4000)
  about: string;

  @IsString()
  @MaxLength(80)
  location: string;

  @IsString()
  @MaxLength(80)
  availability: string;

  @IsString()
  @MaxLength(120)
  email: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== '')
  @Matches(IMAGE_URL, { message: 'photoUrl inválida' })
  photoUrl?: string | null;

  @IsArray()
  @ArrayMaxSize(60)
  @IsString({ each: true })
  @MaxLength(40, { each: true })
  skills: string[];

  @IsArray()
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => LinkDto)
  links: LinkDto[];

  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => ExperienceDto)
  experiences: ExperienceDto[];

  @IsString()
  @MaxLength(8000)
  chatNotes: string;
}

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async getFull() {
    const profile = await this.prisma.profile.findUnique({ where: { id: 1 } });
    if (!profile) throw new NotFoundException('Perfil ainda não configurado.');
    return profile;
  }

  /** Versão pública: as anotações do chat nunca saem pela API aberta. */
  async getPublic() {
    const { chatNotes: _hidden, ...profile } = await this.getFull();
    return profile;
  }

  update(dto: ProfileDto) {
    const data = {
      ...dto,
      photoUrl: dto.photoUrl || null,
      links: dto.links.map(({ label, url }) => ({ label, url })),
      experiences: dto.experiences.map((item) => ({ ...item })),
    };
    return this.prisma.profile.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  }
}

@Controller('profile')
class PublicProfileController {
  constructor(private readonly profile: ProfileService) {}

  @Get()
  get() {
    return this.profile.getPublic();
  }
}

@Controller('admin/profile')
@UseGuards(AuthGuard)
class AdminProfileController {
  constructor(private readonly profile: ProfileService) {}

  @Get()
  get() {
    return this.profile.getFull();
  }

  @Put()
  update(@Body() dto: ProfileDto) {
    return this.profile.update(dto);
  }
}

@Module({
  controllers: [PublicProfileController, AdminProfileController],
  providers: [ProfileService],
  exports: [ProfileService],
})
export class ProfileModule {}
