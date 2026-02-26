import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Role, SupervisionStatus } from '@prisma/client';
import { SupervisionsService } from './supervisions.service';
import {
  CreateSupervisionDto,
  UpdateSupervisionDto,
  SubmitSupervisionDto,
} from './dto/supervision.dto';
import { Roles, CurrentUser } from '../common/decorators';
import { RolesGuard } from '../common/guards';

@Controller('api/v1/supervisions')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class SupervisionsController {
  constructor(private readonly supervisionsService: SupervisionsService) {}

  @Post()
  @Roles(Role.SUPERVISOR)
  create(
    @Body() createDto: CreateSupervisionDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.supervisionsService.create(createDto, userId);
  }

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: SupervisionStatus,
    @Query('supervisorId') supervisorId?: string,
    @Query('instructorId') instructorId?: string,
    @Query('courseId') courseId?: string,
    @Query('collegeId') collegeId?: string,
    @Query('academicYear') academicYear?: string,
    @Query('semester') semester?: string,
    @CurrentUser() user?: any,
  ) {
    return this.supervisionsService.findAll(
      {
        page: page ? parseInt(page) : 1,
        limit: limit ? parseInt(limit) : 20,
        status,
        supervisorId,
        instructorId,
        courseId,
        collegeId,
        academicYear,
        semester,
      },
      user,
    );
  }

  @Get('task-progress')
  @Roles(Role.SUPERVISOR)
  getTaskProgress(
    @CurrentUser('id') userId: string,
    @Query('academicYear') academicYear: string,
    @Query('semester') semester: string,
  ) {
    return this.supervisionsService.getTaskProgress(userId, academicYear, semester);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.supervisionsService.findOne(id, user);
  }

  @Patch(':id')
  @Roles(Role.SUPERVISOR)
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateSupervisionDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.supervisionsService.update(id, updateDto, userId);
  }

  @Post(':id/submit')
  @Roles(Role.SUPERVISOR)
  submit(
    @Param('id') id: string,
    @Body() submitDto: SubmitSupervisionDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.supervisionsService.submit(id, submitDto, userId);
  }

  @Delete(':id')
  @Roles(Role.SUPERVISOR)
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.supervisionsService.remove(id, userId);
  }
}
