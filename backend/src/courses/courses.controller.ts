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
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { Role } from '@prisma/client';
import { CoursesService } from './courses.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { Roles, CurrentUser } from '../common/decorators';
import { RolesGuard } from '../common/guards';

@Controller('api/v1/courses')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  @Roles(Role.SUPER_ADMIN)
  create(@Body() createCourseDto: CreateCourseDto) {
    return this.coursesService.create(createCourseDto);
  }

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('collegeId') collegeId?: string,
    @Query('campus') campus?: string,
    @Query('property') property?: string,
    @Query('academicYear') academicYear?: string,
    @Query('semester') semester?: string,
    @Query('dayOfWeek') dayOfWeek?: string,
    @Query('search') search?: string,
  ) {
    return this.coursesService.findAll({
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
      collegeId,
      campus,
      property,
      academicYear,
      semester,
      dayOfWeek: dayOfWeek ? parseInt(dayOfWeek) : undefined,
      search,
    });
  }

  @Get('calendar')
  getCalendar(
    @Query('academicYear') academicYear: string,
    @Query('semester') semester: string,
    @Query('weekNumber') weekNumber: string,
    @Query('collegeId') collegeId?: string,
    @Query('campus') campus?: string,
  ) {
    return this.coursesService.getCalendar({
      academicYear,
      semester,
      weekNumber: parseInt(weekNumber),
      collegeId,
      campus,
    });
  }

  @Get('import/history')
  @Roles(Role.ACADEMIC_SECRETARY, Role.SUPER_ADMIN)
  getImportHistory(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.coursesService.getImportHistory({
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    });
  }

  @Post('import')
  @Roles(Role.ACADEMIC_SECRETARY, Role.SUPER_ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  importFromExcel(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: any,
  ) {
    return this.coursesService.importFromExcel(file, user.id, user.name);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.coursesService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.SUPER_ADMIN)
  update(@Param('id') id: string, @Body() updateCourseDto: UpdateCourseDto) {
    return this.coursesService.update(id, updateCourseDto);
  }

  @Delete(':id')
  @Roles(Role.SUPER_ADMIN)
  remove(@Param('id') id: string) {
    return this.coursesService.remove(id);
  }
}
