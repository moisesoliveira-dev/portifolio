import { BadRequestException, Controller, Module, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { AuthGuard } from '../auth/auth.guard';
import { config } from '../config';

const MAX_BYTES = 5 * 1024 * 1024;

/** Decide o tipo pelos bytes do arquivo, não pelo nome nem pelo Content-Type. SVG fica de fora. */
function detectExtension(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (['GIF87a', 'GIF89a'].includes(buffer.toString('ascii', 0, 6))) return 'gif';
  return null;
}

@Controller('admin/uploads')
@UseGuards(AuthGuard)
class UploadsController {
  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_BYTES, files: 1 } }))
  async upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Envie um arquivo no campo "file".');
    const extension = detectExtension(file.buffer);
    if (!extension) throw new BadRequestException('Formato não aceito. Use PNG, JPG, WEBP ou GIF.');

    const filename = `${randomUUID()}.${extension}`;
    await mkdir(config.uploadDir, { recursive: true });
    await writeFile(join(config.uploadDir, filename), file.buffer);
    return { url: `/uploads/${filename}` };
  }
}

@Module({ controllers: [UploadsController] })
export class UploadsModule {}
