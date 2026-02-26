import { IsString, IsNotEmpty, IsInt, IsOptional, IsArray, Min, Max } from 'class-validator';

export class CreateSupervisionDto {
  @IsString()
  @IsNotEmpty()
  courseId: string;

  @IsInt()
  @IsOptional()
  weekNumber?: number;
}

export class UpdateSupervisionDto {
  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  demeanorScore?: number;

  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  studentScore?: number;

  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  contentScore?: number;

  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  processScore?: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  commonProblemIds?: string[];

  @IsString()
  @IsOptional()
  highlights?: string;

  @IsString()
  @IsOptional()
  suggestions?: string;
}

export class SubmitSupervisionDto {
  @IsInt()
  @Min(1)
  @Max(5)
  demeanorScore: number;

  @IsInt()
  @Min(1)
  @Max(5)
  studentScore: number;

  @IsInt()
  @Min(1)
  @Max(5)
  contentScore: number;

  @IsInt()
  @Min(1)
  @Max(5)
  processScore: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  commonProblemIds?: string[];

  @IsString()
  @IsNotEmpty()
  highlights: string;

  @IsString()
  @IsNotEmpty()
  suggestions: string;
}

export class SupervisionQueryDto {
  @IsOptional()
  page?: number;

  @IsOptional()
  limit?: number;

  @IsOptional()
  status?: 'PENDING' | 'COMPLETED';

  @IsOptional()
  supervisorId?: string;

  @IsOptional()
  instructorId?: string;

  @IsOptional()
  courseId?: string;

  @IsOptional()
  collegeId?: string;

  @IsOptional()
  academicYear?: string;

  @IsOptional()
  semester?: string;
}
