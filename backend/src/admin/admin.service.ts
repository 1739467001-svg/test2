import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateCommonProblemDto,
  UpdateCommonProblemDto,
  CreateSemesterTaskDto,
  UpdateSemesterTaskDto,
  CreateCollegeDto,
  UpdateCollegeDto,
} from './dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // ========== 常见问题管理 ==========
  async createCommonProblem(dto: CreateCommonProblemDto) {
    const existing = await this.prisma.commonProblem.findUnique({
      where: { content: dto.content },
    });
    if (existing) {
      throw new ConflictException('该问题已存在');
    }

    return this.prisma.commonProblem.create({ data: dto });
  }

  async findAllCommonProblems(activeOnly = false) {
    const where = activeOnly ? { isActive: true } : {};
    return this.prisma.commonProblem.findMany({
      where,
      orderBy: { category: 'asc' },
    });
  }

  async updateCommonProblem(id: string, dto: UpdateCommonProblemDto) {
    const problem = await this.prisma.commonProblem.findUnique({ where: { id } });
    if (!problem) {
      throw new NotFoundException('常见问题不存在');
    }

    return this.prisma.commonProblem.update({
      where: { id },
      data: dto,
    });
  }

  async removeCommonProblem(id: string) {
    const problem = await this.prisma.commonProblem.findUnique({ where: { id } });
    if (!problem) {
      throw new NotFoundException('常见问题不存在');
    }

    await this.prisma.commonProblem.delete({ where: { id } });
    return { message: '常见问题已删除' };
  }

  // ========== 学期任务管理 ==========
  async createOrUpdateSemesterTask(dto: CreateSemesterTaskDto) {
    return this.prisma.semesterTask.upsert({
      where: {
        academicYear_semester: {
          academicYear: dto.academicYear,
          semester: dto.semester,
        },
      },
      update: { taskCount: dto.taskCount },
      create: dto,
    });
  }

  async findAllSemesterTasks() {
    return this.prisma.semesterTask.findMany({
      orderBy: [{ academicYear: 'desc' }, { semester: 'desc' }],
    });
  }

  async findSemesterTask(academicYear: string, semester: string) {
    const task = await this.prisma.semesterTask.findUnique({
      where: { academicYear_semester: { academicYear, semester } },
    });
    if (!task) {
      throw new NotFoundException('学期任务配置不存在');
    }
    return task;
  }

  async updateSemesterTask(id: string, dto: UpdateSemesterTaskDto) {
    const task = await this.prisma.semesterTask.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException('学期任务配置不存在');
    }

    return this.prisma.semesterTask.update({
      where: { id },
      data: dto,
    });
  }

  async removeSemesterTask(id: string) {
    const task = await this.prisma.semesterTask.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException('学期任务配置不存在');
    }

    await this.prisma.semesterTask.delete({ where: { id } });
    return { message: '学期任务配置已删除' };
  }

  // ========== 学院管理 ==========
  async createCollege(dto: CreateCollegeDto) {
    const existing = await this.prisma.college.findUnique({
      where: { name: dto.name },
    });
    if (existing) {
      throw new ConflictException('该学院已存在');
    }

    return this.prisma.college.create({ data: dto });
  }

  async findAllColleges() {
    return this.prisma.college.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { users: true, courses: true },
        },
      },
    });
  }

  async findOneCollege(id: string) {
    const college = await this.prisma.college.findUnique({
      where: { id },
      include: {
        _count: {
          select: { users: true, courses: true },
        },
      },
    });
    if (!college) {
      throw new NotFoundException('学院不存在');
    }
    return college;
  }

  async updateCollege(id: string, dto: UpdateCollegeDto) {
    const college = await this.prisma.college.findUnique({ where: { id } });
    if (!college) {
      throw new NotFoundException('学院不存在');
    }

    if (dto.name && dto.name !== college.name) {
      const existing = await this.prisma.college.findUnique({
        where: { name: dto.name },
      });
      if (existing) {
        throw new ConflictException('该学院名称已存在');
      }
    }

    return this.prisma.college.update({
      where: { id },
      data: dto,
    });
  }

  async removeCollege(id: string) {
    const college = await this.prisma.college.findUnique({
      where: { id },
      include: { _count: { select: { users: true, courses: true } } },
    });
    if (!college) {
      throw new NotFoundException('学院不存在');
    }

    if (college._count.users > 0 || college._count.courses > 0) {
      throw new ConflictException('该学院下存在用户或课程，无法删除');
    }

    await this.prisma.college.delete({ where: { id } });
    return { message: '学院已删除' };
  }
}
