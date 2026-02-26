import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Response } from 'express';
import { Role } from '@prisma/client';
import { ReportsService } from './reports.service';
import { Roles, CurrentUser } from '../common/decorators';
import { RolesGuard } from '../common/guards';

@Controller('api/v1/reports')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard')
  getDashboard(
    @CurrentUser() user: any,
    @Query('academicYear') academicYear: string,
    @Query('semester') semester: string,
  ) {
    return this.reportsService.getDashboard(user, academicYear, semester);
  }

  @Get('supervisor-stats')
  @Roles(Role.ACADEMIC_SECRETARY, Role.SUPER_ADMIN)
  getSupervisorStats(
    @Query('collegeId') collegeId: string,
    @Query('academicYear') academicYear: string,
    @Query('semester') semester: string,
    @CurrentUser() user: any,
  ) {
    const effectiveCollegeId =
      user.role === Role.ACADEMIC_SECRETARY ? user.collegeId : collegeId;
    return this.reportsService.getSupervisorStats(
      effectiveCollegeId,
      academicYear,
      semester,
    );
  }

  @Get('college-stats')
  @Roles(Role.SUPER_ADMIN)
  getCollegeStats(
    @Query('academicYear') academicYear: string,
    @Query('semester') semester: string,
  ) {
    return this.reportsService.getCollegeStats(academicYear, semester);
  }

  @Get('common-problem-stats')
  @Roles(Role.ACADEMIC_SECRETARY, Role.SUPER_ADMIN)
  getCommonProblemStats(
    @Query('collegeId') collegeId: string,
    @Query('academicYear') academicYear: string,
    @Query('semester') semester: string,
    @CurrentUser() user: any,
  ) {
    const effectiveCollegeId =
      user.role === Role.ACADEMIC_SECRETARY ? user.collegeId : collegeId;
    return this.reportsService.getCommonProblemStats(
      effectiveCollegeId,
      academicYear,
      semester,
    );
  }

  @Get('export')
  @Roles(Role.ACADEMIC_SECRETARY, Role.SUPER_ADMIN)
  async exportReport(
    @Query('collegeId') collegeId: string,
    @Query('academicYear') academicYear: string,
    @Query('semester') semester: string,
    @CurrentUser() user: any,
    @Res() res: Response,
  ) {
    const effectiveCollegeId =
      user.role === Role.ACADEMIC_SECRETARY ? user.collegeId : collegeId;
    const buffer = await this.reportsService.exportReport(
      effectiveCollegeId,
      academicYear,
      semester,
    );

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=supervision_report_${academicYear}_${semester}.xlsx`,
    );
    res.send(buffer);
  }
}
