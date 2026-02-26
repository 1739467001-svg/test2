import { IsString, IsNotEmpty, IsInt, IsOptional, IsBoolean, Min } from 'class-validator';

// 常见问题 DTO
export class CreateCommonProblemDto {
  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdateCommonProblemDto {
  @IsString()
  @IsOptional()
  content?: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

// 学期任务 DTO
export class CreateSemesterTaskDto {
  @IsString()
  @IsNotEmpty()
  academicYear: string;

  @IsString()
  @IsNotEmpty()
  semester: string;

  @IsInt()
  @Min(1)
  taskCount: number;
}

export class UpdateSemesterTaskDto {
  @IsInt()
  @Min(1)
  @IsOptional()
  taskCount?: number;
}

// 学院 DTO
export class CreateCollegeDto {
  @IsString()
  @IsNotEmpty()
  name: string;
}

export class UpdateCollegeDto {
  @IsString()
  @IsOptional()
  name?: string;
}
