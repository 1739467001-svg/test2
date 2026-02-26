import { IsString, IsNotEmpty, IsInt, IsOptional, Min, Max } from 'class-validator';

export class CreateCourseDto {
  @IsString()
  @IsNotEmpty()
  academicYear: string;

  @IsString()
  @IsNotEmpty()
  semester: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  property: string;

  @IsString()
  @IsNotEmpty()
  location: string;

  @IsString()
  @IsNotEmpty()
  classNumber: string;

  @IsString()
  @IsNotEmpty()
  instructorName: string;

  @IsString()
  @IsNotEmpty()
  campus: string;

  @IsInt()
  @Min(1)
  @Max(7)
  dayOfWeek: number;

  @IsString()
  @IsNotEmpty()
  weekType: string;

  @IsString()
  @IsNotEmpty()
  weekPattern: string;

  @IsString()
  @IsNotEmpty()
  timeSlot: string;

  @IsString()
  @IsNotEmpty()
  studentMajor: string;

  @IsInt()
  @Min(0)
  studentCount: number;

  @IsString()
  @IsNotEmpty()
  collegeId: string;
}

export class UpdateCourseDto {
  @IsString()
  @IsOptional()
  academicYear?: string;

  @IsString()
  @IsOptional()
  semester?: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  property?: string;

  @IsString()
  @IsOptional()
  location?: string;

  @IsString()
  @IsOptional()
  classNumber?: string;

  @IsString()
  @IsOptional()
  instructorName?: string;

  @IsString()
  @IsOptional()
  campus?: string;

  @IsInt()
  @Min(1)
  @Max(7)
  @IsOptional()
  dayOfWeek?: number;

  @IsString()
  @IsOptional()
  weekType?: string;

  @IsString()
  @IsOptional()
  weekPattern?: string;

  @IsString()
  @IsOptional()
  timeSlot?: string;

  @IsString()
  @IsOptional()
  studentMajor?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  studentCount?: number;

  @IsString()
  @IsOptional()
  collegeId?: string;
}

export class CourseQueryDto {
  @IsOptional()
  page?: number;

  @IsOptional()
  limit?: number;

  @IsOptional()
  collegeId?: string;

  @IsOptional()
  campus?: string;

  @IsOptional()
  property?: string;

  @IsOptional()
  academicYear?: string;

  @IsOptional()
  semester?: string;

  @IsOptional()
  dayOfWeek?: number;

  @IsOptional()
  search?: string;
}
