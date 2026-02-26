import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import * as XLSX from 'xlsx';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto, UpdateCourseDto, CourseQueryDto } from './dto/course.dto';

// Excel表头映射
const EXCEL_HEADERS = [
  '学年', '学期', '开课院系', '课程名称', '课程性质',
  '教室名称', '班级编号', '主讲教师', '校区名称',
  '星期几', '单双周', '节次', '自定义周次', '学生专业', '选中人数'
];

// 星期几映射
const DAY_MAP: Record<string, number> = {
  '星期一': 1, '星期二': 2, '星期三': 3, '星期四': 4,
  '星期五': 5, '星期六': 6, '星期日': 7,
  '周一': 1, '周二': 2, '周三': 3, '周四': 4,
  '周五': 5, '周六': 6, '周日': 7,
};

// 单双周映射
const WEEK_TYPE_MAP: Record<string, string> = {
  '全部': 'ALL', '单周': 'ODD', '双周': 'EVEN',
  '所有': 'ALL', '单': 'ODD', '双': 'EVEN',
};

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  async create(createCourseDto: CreateCourseDto) {
    return this.prisma.course.create({
      data: createCourseDto,
      include: { college: true },
    });
  }

  async findAll(query: CourseQueryDto) {
    const {
      page = 1,
      limit = 20,
      collegeId,
      campus,
      property,
      academicYear,
      semester,
      dayOfWeek,
      search,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (collegeId) where.collegeId = collegeId;
    if (campus) where.campus = campus;
    if (property) where.property = property;
    if (academicYear) where.academicYear = academicYear;
    if (semester) where.semester = semester;
    if (dayOfWeek) where.dayOfWeek = dayOfWeek;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { instructorName: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [courses, total] = await Promise.all([
      this.prisma.course.findMany({
        where,
        skip,
        take: limit,
        include: { college: true },
        orderBy: [{ dayOfWeek: 'asc' }, { timeSlot: 'asc' }],
      }),
      this.prisma.course.count({ where }),
    ]);

    return {
      data: courses,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    };
  }

  async findOne(id: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: { college: true },
    });

    if (!course) {
      throw new NotFoundException('课程不存在');
    }

    return course;
  }

  async update(id: string, updateCourseDto: UpdateCourseDto) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) {
      throw new NotFoundException('课程不存在');
    }

    return this.prisma.course.update({
      where: { id },
      data: updateCourseDto,
      include: { college: true },
    });
  }

  async remove(id: string) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) {
      throw new NotFoundException('课程不存在');
    }

    await this.prisma.course.delete({ where: { id } });
    return { message: '课程已删除' };
  }

  async importFromExcel(
    file: Express.Multer.File,
    operatorId: string,
    operatorName: string,
  ) {
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

    if (data.length < 2) {
      throw new BadRequestException('Excel文件为空或格式不正确');
    }

    // 验证表头
    const headers = data[0].map((h: any) => String(h).trim());
    const missingHeaders = EXCEL_HEADERS.filter(h => !headers.includes(h));
    if (missingHeaders.length > 0) {
      throw new BadRequestException(`缺少必要的表头: ${missingHeaders.join(', ')}`);
    }

    // 获取所有学院
    const colleges = await this.prisma.college.findMany();
    const collegeMap = new Map(colleges.map(c => [c.name, c.id]));

    const errors: { row: number; field: string; message: string }[] = [];
    const coursesToCreate: any[] = [];

    // 解析数据行
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (!row || row.length === 0) continue;

      try {
        const rowData: Record<string, any> = {};
        headers.forEach((header: string, index: number) => {
          rowData[header] = row[index];
        });

        // 验证必填字段
        for (const header of EXCEL_HEADERS) {
          if (rowData[header] === undefined || rowData[header] === '') {
            errors.push({ row: i + 1, field: header, message: `${header}不能为空` });
          }
        }

        // 查找学院
        const collegeName = String(rowData['开课院系']).trim();
        const collegeId = collegeMap.get(collegeName);
        if (!collegeId) {
          errors.push({ row: i + 1, field: '开课院系', message: `未找到学院: ${collegeName}` });
          continue;
        }

        // 解析星期几
        let dayOfWeek: number;
        const dayValue = String(rowData['星期几']).trim();
        if (/^\d+$/.test(dayValue)) {
          dayOfWeek = parseInt(dayValue);
        } else {
          dayOfWeek = DAY_MAP[dayValue];
        }
        if (!dayOfWeek || dayOfWeek < 1 || dayOfWeek > 7) {
          errors.push({ row: i + 1, field: '星期几', message: `无效的星期值: ${dayValue}` });
          continue;
        }

        // 解析单双周
        const weekTypeValue = String(rowData['单双周']).trim();
        const weekType = WEEK_TYPE_MAP[weekTypeValue] || 'ALL';

        // 解析选中人数
        const studentCount = parseInt(String(rowData['选中人数'])) || 0;

        coursesToCreate.push({
          academicYear: String(rowData['学年']).trim(),
          semester: String(rowData['学期']).trim(),
          name: String(rowData['课程名称']).trim(),
          property: String(rowData['课程性质']).trim(),
          location: String(rowData['教室名称']).trim(),
          classNumber: String(rowData['班级编号']).trim(),
          instructorName: String(rowData['主讲教师']).trim(),
          campus: String(rowData['校区名称']).trim(),
          dayOfWeek,
          weekType,
          weekPattern: String(rowData['自定义周次']).trim(),
          timeSlot: String(rowData['节次']).trim(),
          studentMajor: String(rowData['学生专业']).trim(),
          studentCount,
          collegeId,
        });
      } catch (error) {
        errors.push({ row: i + 1, field: '未知', message: String(error) });
      }
    }

    // 批量创建课程
    let successCount = 0;
    if (coursesToCreate.length > 0 && errors.length === 0) {
      const result = await this.prisma.course.createMany({
        data: coursesToCreate,
        skipDuplicates: true,
      });
      successCount = result.count;
    }

    // 记录导入历史
    await this.prisma.importHistory.create({
      data: {
        operatorId,
        operatorName,
        fileName: file.originalname,
        totalCount: data.length - 1,
        successCount,
        failureCount: errors.length,
        errorLog: errors.length > 0 ? JSON.stringify(errors) : null,
      },
    });

    return {
      successCount,
      failureCount: errors.length,
      errors: errors.slice(0, 50), // 最多返回50条错误
    };
  }

  async getImportHistory(query: { page?: number; limit?: number }) {
    const { page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const [history, total] = await Promise.all([
      this.prisma.importHistory.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.importHistory.count(),
    ]);

    return {
      data: history,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    };
  }

  // 获取课程日历数据
  async getCalendar(query: {
    academicYear: string;
    semester: string;
    weekNumber: number;
    collegeId?: string;
    campus?: string;
  }) {
    const { academicYear, semester, weekNumber, collegeId, campus } = query;

    const where: any = { academicYear, semester };
    if (collegeId) where.collegeId = collegeId;
    if (campus) where.campus = campus;

    const courses = await this.prisma.course.findMany({
      where,
      include: { college: true },
    });

    // 过滤出当前周次的课程
    return courses.filter(course => {
      const weeks = this.parseWeekPattern(course.weekPattern);
      let filteredWeeks = weeks;

      // 根据单双周过滤
      if (course.weekType === 'ODD') {
        filteredWeeks = weeks.filter(w => w % 2 === 1);
      } else if (course.weekType === 'EVEN') {
        filteredWeeks = weeks.filter(w => w % 2 === 0);
      }

      return filteredWeeks.includes(weekNumber);
    });
  }

  // 解析周次模式
  private parseWeekPattern(pattern: string): number[] {
    const weeks: number[] = [];
    const parts = pattern.split(',');

    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.includes('-')) {
        const [start, end] = trimmed.split('-').map(n => parseInt(n.trim()));
        for (let i = start; i <= end; i++) {
          weeks.push(i);
        }
      } else {
        const num = parseInt(trimmed);
        if (!isNaN(num)) {
          weeks.push(num);
        }
      }
    }

    return [...new Set(weeks)].sort((a, b) => a - b);
  }
}
