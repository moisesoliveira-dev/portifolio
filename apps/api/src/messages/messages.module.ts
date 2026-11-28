import { Body, Controller, Delete, Get, HttpCode, Module, NotFoundException, Param, Patch, Post, UseGuards } from '@nestjs/common';
import type { ContactInput } from '@portfolio/shared';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { IsBoolean, IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { AuthGuard } from '../auth/auth.guard';
import { PrismaService } from '../prisma.service';

class CreateMessageDto implements ContactInput {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name: string;

  @IsEmail()
  @MaxLength(120)
  email: string;

  @IsString()
  @MinLength(10)
  @MaxLength(3000)
  body: string;

  /** Campo-isca: humanos não o veem; se vier preenchido, é bot. */
  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}

class UpdateMessageDto {
  @IsBoolean()
  read: boolean;
}

@Controller('messages')
class PublicMessagesController {
  constructor(private readonly prisma: PrismaService) {}

  @Post()
  @HttpCode(201)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  async create(@Body() { website, ...data }: CreateMessageDto) {
    if (!website) await this.prisma.message.create({ data });
    return { ok: true };
  }
}

@Controller('admin/messages')
@UseGuards(AuthGuard)
class AdminMessagesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list() {
    return this.prisma.message.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateMessageDto) {
    const result = await this.prisma.message.updateMany({ where: { id }, data: { read: dto.read } });
    if (!result.count) throw new NotFoundException();
    return { ok: true };
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const result = await this.prisma.message.deleteMany({ where: { id } });
    if (!result.count) throw new NotFoundException();
    return { ok: true };
  }
}

@Module({ controllers: [PublicMessagesController, AdminMessagesController] })
export class MessagesModule {}
