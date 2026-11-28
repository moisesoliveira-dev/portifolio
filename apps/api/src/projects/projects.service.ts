import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import type { ProjectDto } from './project.dto';

const order: Prisma.ProjectOrderByWithRelationInput[] = [{ position: 'asc' }, { createdAt: 'desc' }];

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  listPublished() {
    return this.prisma.project.findMany({ where: { published: true }, orderBy: order });
  }

  async findPublished(slug: string) {
    const project = await this.prisma.project.findFirst({ where: { slug, published: true } });
    if (!project) throw new NotFoundException('Projeto não encontrado.');
    return project;
  }

  listAll() {
    return this.prisma.project.findMany({ orderBy: order });
  }

  async create(dto: ProjectDto) {
    const last = await this.prisma.project.aggregate({ _max: { position: true } });
    return this.handle(() =>
      this.prisma.project.create({ data: { ...this.normalize(dto), position: (last._max.position ?? -1) + 1 } }),
    );
  }

  update(id: string, dto: ProjectDto) {
    return this.handle(() => this.prisma.project.update({ where: { id }, data: this.normalize(dto) }));
  }

  remove(id: string) {
    return this.handle(() => this.prisma.project.delete({ where: { id } }));
  }

  async reorder(ids: string[]) {
    await this.prisma.$transaction(
      ids.map((id, position) => this.prisma.project.updateMany({ where: { id }, data: { position } })),
    );
    return this.listAll();
  }

  private normalize(dto: ProjectDto) {
    return { ...dto, coverUrl: dto.coverUrl || null, liveUrl: dto.liveUrl || null, repoUrl: dto.repoUrl || null };
  }

  private async handle<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') throw new ConflictException('Já existe um projeto com esse slug.');
        if (error.code === 'P2025') throw new NotFoundException('Projeto não encontrado.');
      }
      throw error;
    }
  }
}
