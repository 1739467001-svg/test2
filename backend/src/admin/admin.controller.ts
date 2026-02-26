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
import { Role } from '@prisma/client';
import { AdminService } from './admin.service';
import {
  CreateCommonProblemDto,
  UpdateCommonProblemDto,
  CreateSemesterTaskDto,
  UpdateSemesterTaskDto,
  CreateCollegeDto,
  UpdateCollegeDto,
} from './dto/admin.dto';
import { Roles } from '../common/decorators';
import { RolesGuard } from '../common/guards';

@Controller('api/v1/admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ========== 常见问题 ==========
  @Post('common-problems')
  @Roles(Role.SUPER_ADMIN)
  createCommonProblem(@Body() dto: CreateCommonProblemDto) {
    return this.adminService.createCommonProblem(dto);
  }

  @Get('common-problems')
  findAllCommonProblems(@Query('activeOnly') activeOnly?: string) {
    return this.adminService.findAllCommonProblems(activeOnly === 'true');
  }

  @Patch('common-problems/:id')
  @Roles(Role.SUPER_ADMIN)
  updateCommonProblem(
    @Param('id') id: string,
    @Body() dto: UpdateCommonProblemDto,
  ) {
    return this.adminService.updateCommonProblem(id, dto);
  }

  @Delete('common-problems/:id')
  @Roles(Role.SUPER_ADMIN)
  removeCommonProblem(@Param('id') id: string) {
    return this.adminService.removeCommonProblem(id);
  }

  // ========== 学期任务 ==========
  @Post('semester-task')
  @Roles(Role.SUPER_ADMIN)
  createOrUpdateSemesterTask(@Body() dto: CreateSemesterTaskDto) {
    return this.adminService.createOrUpdateSemesterTask(dto);
  }

  @Get('semester-tasks')
  @Roles(Role.SUPER_ADMIN)
  findAllSemesterTasks() {
    return this.adminService.findAllSemesterTasks();
  }

  @Get('semester-task')
  findSemesterTask(
    @Query('academicYear') academicYear: string,
    @Query('semester') semester: string,
  ) {
    return this.adminService.findSemesterTask(academicYear, semester);
  }

  @Patch('semester-tasks/:id')
  @Roles(Role.SUPER_ADMIN)
  updateSemesterTask(
    @Param('id') id: string,
    @Body() dto: UpdateSemesterTaskDto,
  ) {
    return this.adminService.updateSemesterTask(id, dto);
  }

  @Delete('semester-tasks/:id')
  @Roles(Role.SUPER_ADMIN)
  removeSemesterTask(@Param('id') id: string) {
    return this.adminService.removeSemesterTask(id);
  }

  // ========== 学院管理 ==========
  @Post('colleges')
  @Roles(Role.SUPER_ADMIN)
  createCollege(@Body() dto: CreateCollegeDto) {
    return this.adminService.createCollege(dto);
  }

  @Get('colleges')
  findAllColleges() {
    return this.adminService.findAllColleges();
  }

  @Get('colleges/:id')
  findOneCollege(@Param('id') id: string) {
    return this.adminService.findOneCollege(id);
  }

  @Patch('colleges/:id')
  @Roles(Role.SUPER_ADMIN)
  updateCollege(@Param('id') id: string, @Body() dto: UpdateCollegeDto) {
    return this.adminService.updateCollege(id, dto);
  }

  @Delete('colleges/:id')
  @Roles(Role.SUPER_ADMIN)
  removeCollege(@Param('id') id: string) {
    return this.adminService.removeCollege(id);
  }
}
