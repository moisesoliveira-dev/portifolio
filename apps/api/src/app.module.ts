import { Controller, Get, Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { ChatModule } from './chat/chat.module';
import { MessagesModule } from './messages/messages.module';
import { PrismaModule, PrismaService } from './prisma.service';
import { ProfileModule } from './profile/profile.module';
import { ProjectsModule } from './projects/projects.module';
import { UploadsModule } from './uploads/uploads.module';

@Controller('health')
class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check() {
    await this.prisma.$queryRaw`SELECT 1`;
    return { status: 'ok' };
  }
}

@Module({
  imports: [
    ThrottlerModule.forRoot({ throttlers: [{ limit: 60, ttl: 60_000 }], errorMessage: 'Muitas tentativas. Aguarde um minuto.' }),
    PrismaModule,
    AuthModule,
    ProjectsModule,
    ProfileModule,
    MessagesModule,
    UploadsModule,
    ChatModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
