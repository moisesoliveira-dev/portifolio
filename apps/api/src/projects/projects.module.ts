import { Body, Controller, Delete, Get, Module, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { ProjectDto, ReorderDto } from './project.dto';
import { ProjectsService } from './projects.service';

@Controller('projects')
class PublicProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list() {
    return this.projects.listPublished();
  }

  @Get(':slug')
  find(@Param('slug') slug: string) {
    return this.projects.findPublished(slug);
  }
}

@Controller('admin/projects')
@UseGuards(AuthGuard)
class AdminProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list() {
    return this.projects.listAll();
  }

  @Post()
  create(@Body() dto: ProjectDto) {
    return this.projects.create(dto);
  }

  @Put('order')
  reorder(@Body() dto: ReorderDto) {
    return this.projects.reorder(dto.ids);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: ProjectDto) {
    return this.projects.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.projects.remove(id);
  }
}

@Module({
  controllers: [PublicProjectsController, AdminProjectsController],
  providers: [ProjectsService],
  exports: [ProjectsService],
})
export class ProjectsModule {}
