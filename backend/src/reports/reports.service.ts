import { Injectable } from '@nestjs/common';
import * as XLSX from 'xlsx';
import { PrismaService } from '../prisma/prisma.service';
import { Role, SupervisionStatus } from '@prisma/client';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  // 获取仪表盘统计数据
  async getDashboard(user: any, academicYear: string, semester: string) {
    const baseWhere: any = {
      course: { academicYear, semester },
    };

    // 根据角色限制数据范围
    if (user.role === Role.SUPERVISOR) {
      baseWhere.supervisorId = user.id;
    } else if (user.role === Role.INSTRUCTOR) {
      baseWhere.instructorId = user.id;
    } else if (user.role === Role.ACADEMIC_SECRETARY) {
      baseWhere.course = { ...baseWhere.course, collegeId: user.collegeId };
    }

    const [
      totalSupervisions,
      completedSupervisions,
      pendingSupervisions,
      avgScores,
      semesterTask,
    ] = await Promise.all([
      this.prisma.supervision.count({ where: baseWhere }),
      this.prisma.supervision.count({
        where: { ...baseWhere, status: SupervisionStatus.COMPLETED },
      }),
      this.prisma.supervision.count({
        where: { ...baseWhere, status: SupervisionStatus.PENDING },
      }),
      this.prisma.supervision.aggregate({
        where: { ...baseWhere, status: SupervisionStatus.COMPLETED },
        _avg: {
          demeanorScore: true,
          studentScore: true,
          contentScore: true,
          processScore: true,
          overallScore: true,
        },
      }),
      this.prisma.semesterTask.findUnique({
        where: { academicYear_semester: { academicYear, semester } },
      }),
    ]);

    const taskTotal = semesterTask?.taskCount || 9;

    return {
      taskProgress: {
        completed: completedSupervisions,
        total: user.role === Role.SUPERVISOR ? taskTotal : totalSupervisions,
        percentage:
          user.role === Role.SUPERVISOR
            ? Math.round((completedSupervisions / taskTotal) * 100)
            : totalSupervisions > 0
            ? Math.round((completedSupervisions / totalSupervisions) * 100)
            : 0,
      },
      pending: pendingSupervisions,
      averageScores: {
        demeanor: avgScores._avg.demeanorScore
          ? Math.round(avgScores._avg.demeanorScore * 10) / 10
          : null,
        student: avgScores._avg.studentScore
          ? Math.round(avgScores._avg.studentScore * 10) / 10
          : null,
        content: avgScores._avg.contentScore
          ? Math.round(avgScores._avg.contentScore * 10) / 10
          : null,
        process: avgScores._avg.processScore
          ? Math.round(avgScores._avg.processScore * 10) / 10
          : null,
        overall: avgScores._avg.overallScore
          ? Math.round(avgScores._avg.overallScore * 10) / 10
          : null,
      },
    };
  }

  // 获取督导任务完成情况统计
  async getSupervisorStats(
    collegeId: string | null,
    academicYear: string,
    semester: string,
  ) {
    const supervisorWhere: any = { role: Role.SUPERVISOR };
    if (collegeId) {
      supervisorWhere.collegeId = collegeId;
    }

    const supervisors = await this.prisma.user.findMany({
      where: supervisorWhere,
      select: { id: true, name: true, email: true, college: true },
    });

    const semesterTask = await this.prisma.semesterTask.findUnique({
      where: { academicYear_semester: { academicYear, semester } },
    });
    const taskTotal = semesterTask?.taskCount || 9;

    const stats = await Promise.all(
      supervisors.map(async (supervisor) => {
        const completed = await this.prisma.supervision.count({
          where: {
            supervisorId: supervisor.id,
            status: SupervisionStatus.COMPLETED,
            course: { academicYear, semester },
          },
        });

        return {
          ...supervisor,
          completed,
          total: taskTotal,
          percentage: Math.round((completed / taskTotal) * 100),
        };
      }),
    );

    return stats.sort((a, b) => b.percentage - a.percentage);
  }

  // 获取学院统计数据
  async getCollegeStats(academicYear: string, semester: string) {
    const colleges = await this.prisma.college.findMany();

    const stats = await Promise.all(
      colleges.map(async (college) => {
        const [courseCount, supervisionCount, avgScore] = await Promise.all([
          this.prisma.course.count({
            where: { collegeId: college.id, academicYear, semester },
          }),
          this.prisma.supervision.count({
            where: {
              course: { collegeId: college.id, academicYear, semester },
              status: SupervisionStatus.COMPLETED,
            },
          }),
          this.prisma.supervision.aggregate({
            where: {
              course: { collegeId: college.id, academicYear, semester },
              status: SupervisionStatus.COMPLETED,
            },
            _avg: { overallScore: true },
          }),
        ]);

        return {
          ...college,
          courseCount,
          supervisionCount,
          averageScore: avgScore._avg.overallScore
            ? Math.round(avgScore._avg.overallScore * 10) / 10
            : null,
        };
      }),
    );

    return stats.sort((a, b) => (b.averageScore || 0) - (a.averageScore || 0));
  }

  // 获取常见问题统计
  async getCommonProblemStats(
    collegeId: string | null,
    academicYear: string,
    semester: string,
  ) {
    const where: any = {
      status: SupervisionStatus.COMPLETED,
      course: { academicYear, semester },
    };
    if (collegeId) {
      where.course.collegeId = collegeId;
    }

    const supervisions = await this.prisma.supervision.findMany({
      where,
      select: { commonProblemIds: true },
    });

    const problemCounts: Record<string, number> = {};
    supervisions.forEach((s) => {
      s.commonProblemIds.forEach((id) => {
        problemCounts[id] = (problemCounts[id] || 0) + 1;
      });
    });

    const problems = await this.prisma.commonProblem.findMany();
    const problemMap = new Map(problems.map((p) => [p.id, p]));

    return Object.entries(problemCounts)
      .map(([id, count]) => ({
        problem: problemMap.get(id),
        count,
      }))
      .filter((item) => item.problem)
      .sort((a, b) => b.count - a.count);
  }

  // 导出报表
  async exportReport(
    collegeId: string | null,
    academicYear: string,
    semester: string,
  ) {
    const where: any = {
      status: SupervisionStatus.COMPLETED,
      course: { academicYear, semester },
    };
    if (collegeId) {
      where.course.collegeId = collegeId;
    }

    const supervisions = await this.prisma.supervision.findMany({
      where,
      include: {
        supervisor: { select: { name: true } },
        instructor: { select: { name: true } },
        course: { include: { college: true } },
      },
      orderBy: { submittedAt: 'desc' },
    });

    const data = supervisions.map((s) => ({
      督导老师: s.supervisor.name,
      授课教师: s.course.instructorName,
      课程名称: s.course.name,
      学院: s.course.college.name,
      上课时间: `星期${s.course.dayOfWeek} 第${s.course.timeSlot}节`,
      教室: s.course.location,
      教师风范: s.demeanorScore,
      学生状态: s.studentScore,
      课程内容: s.contentScore,
      教学过程: s.processScore,
      综合评分: s.overallScore,
      课程亮点: s.highlights,
      不足与建议: s.suggestions,
      提交时间: s.submittedAt?.toISOString().split('T')[0],
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '督导评价报表');

    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  }
}
