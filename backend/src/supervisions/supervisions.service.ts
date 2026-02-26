import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateSupervisionDto,
  UpdateSupervisionDto,
  SubmitSupervisionDto,
  SupervisionQueryDto,
} from './dto/supervision.dto';
import { SupervisionStatus, Role } from '@prisma/client';

@Injectable()
export class SupervisionsService {
  constructor(private prisma: PrismaService) {}

  async create(createDto: CreateSupervisionDto, supervisorId: string) {
    // 验证课程存在
    const course = await this.prisma.course.findUnique({
      where: { id: createDto.courseId },
    });
    if (!course) {
      throw new NotFoundException('课程不存在');
    }

    // 查找授课教师（如果存在）
    const instructor = await this.prisma.user.findFirst({
      where: {
        name: course.instructorName,
        role: Role.INSTRUCTOR,
      },
    });

    return this.prisma.supervision.create({
      data: {
        supervisorId,
        courseId: createDto.courseId,
        instructorId: instructor?.id,
        weekNumber: createDto.weekNumber,
        status: SupervisionStatus.PENDING,
      },
      include: {
        supervisor: { select: { id: true, name: true, email: true } },
        instructor: { select: { id: true, name: true, email: true } },
        course: { include: { college: true } },
      },
    });
  }

  async findAll(query: SupervisionQueryDto, user: any) {
    const {
      page = 1,
      limit = 20,
      status,
      supervisorId,
      instructorId,
      courseId,
      collegeId,
      academicYear,
      semester,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    // 根据角色限制数据范围
    if (user.role === Role.SUPERVISOR) {
      where.supervisorId = user.id;
    } else if (user.role === Role.INSTRUCTOR) {
      where.instructorId = user.id;
    } else if (user.role === Role.ACADEMIC_SECRETARY) {
      where.course = { collegeId: user.collegeId };
    }
    // SUPER_ADMIN 可以查看所有

    if (status) where.status = status;
    if (supervisorId) where.supervisorId = supervisorId;
    if (instructorId) where.instructorId = instructorId;
    if (courseId) where.courseId = courseId;
    if (collegeId) where.course = { ...where.course, collegeId };
    if (academicYear) where.course = { ...where.course, academicYear };
    if (semester) where.course = { ...where.course, semester };

    const [supervisions, total] = await Promise.all([
      this.prisma.supervision.findMany({
        where,
        skip,
        take: limit,
        include: {
          supervisor: { select: { id: true, name: true, email: true } },
          instructor: { select: { id: true, name: true, email: true } },
          course: { include: { college: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.supervision.count({ where }),
    ]);

    return {
      data: supervisions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    };
  }

  async findOne(id: string, user: any) {
    const supervision = await this.prisma.supervision.findUnique({
      where: { id },
      include: {
        supervisor: { select: { id: true, name: true, email: true } },
        instructor: { select: { id: true, name: true, email: true } },
        course: { include: { college: true } },
      },
    });

    if (!supervision) {
      throw new NotFoundException('评价记录不存在');
    }

    // 权限检查
    if (user.role === Role.SUPERVISOR && supervision.supervisorId !== user.id) {
      throw new ForbiddenException('无权访问此评价记录');
    }
    if (user.role === Role.INSTRUCTOR && supervision.instructorId !== user.id) {
      throw new ForbiddenException('无权访问此评价记录');
    }

    return supervision;
  }

  async update(id: string, updateDto: UpdateSupervisionDto, userId: string) {
    const supervision = await this.prisma.supervision.findUnique({
      where: { id },
    });

    if (!supervision) {
      throw new NotFoundException('评价记录不存在');
    }

    if (supervision.supervisorId !== userId) {
      throw new ForbiddenException('只能修改自己的评价记录');
    }

    // 检查是否在24小时内
    if (supervision.submittedAt) {
      const hoursSinceSubmit =
        (Date.now() - supervision.submittedAt.getTime()) / (1000 * 60 * 60);
      if (hoursSinceSubmit > 24) {
        throw new BadRequestException('已提交的评价只能在24小时内修改');
      }
    }

    return this.prisma.supervision.update({
      where: { id },
      data: updateDto,
      include: {
        supervisor: { select: { id: true, name: true, email: true } },
        instructor: { select: { id: true, name: true, email: true } },
        course: { include: { college: true } },
      },
    });
  }

  async submit(id: string, submitDto: SubmitSupervisionDto, userId: string) {
    const supervision = await this.prisma.supervision.findUnique({
      where: { id },
    });

    if (!supervision) {
      throw new NotFoundException('评价记录不存在');
    }

    if (supervision.supervisorId !== userId) {
      throw new ForbiddenException('只能提交自己的评价记录');
    }

    // 计算综合评分
    const overallScore =
      (submitDto.demeanorScore +
        submitDto.studentScore +
        submitDto.contentScore +
        submitDto.processScore) /
      4;

    return this.prisma.supervision.update({
      where: { id },
      data: {
        ...submitDto,
        overallScore: Math.round(overallScore * 10) / 10,
        status: SupervisionStatus.COMPLETED,
        submittedAt: new Date(),
      },
      include: {
        supervisor: { select: { id: true, name: true, email: true } },
        instructor: { select: { id: true, name: true, email: true } },
        course: { include: { college: true } },
      },
    });
  }

  async remove(id: string, userId: string) {
    const supervision = await this.prisma.supervision.findUnique({
      where: { id },
    });

    if (!supervision) {
      throw new NotFoundException('评价记录不存在');
    }

    if (supervision.supervisorId !== userId) {
      throw new ForbiddenException('只能删除自己的评价记录');
    }

    if (supervision.status === SupervisionStatus.COMPLETED) {
      throw new BadRequestException('已完成的评价不能删除');
    }

    await this.prisma.supervision.delete({ where: { id } });
    return { message: '评价记录已删除' };
  }

  // 获取督导任务进度
  async getTaskProgress(supervisorId: string, academicYear: string, semester: string) {
    const [completed, semesterTask] = await Promise.all([
      this.prisma.supervision.count({
        where: {
          supervisorId,
          status: SupervisionStatus.COMPLETED,
          course: { academicYear, semester },
        },
      }),
      this.prisma.semesterTask.findUnique({
        where: { academicYear_semester: { academicYear, semester } },
      }),
    ]);

    return {
      completed,
      total: semesterTask?.taskCount || 9,
      percentage: semesterTask
        ? Math.round((completed / semesterTask.taskCount) * 100)
        : Math.round((completed / 9) * 100),
    };
  }
}
