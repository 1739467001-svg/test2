import { IsEmail, IsNotEmpty, IsString, IsEnum, IsOptional, MinLength } from 'class-validator';
import { Role } from '@prisma/client';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty({ message: '姓名不能为空' })
  name: string;

  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  @IsNotEmpty({ message: '邮箱不能为空' })
  email: string;

  @IsString()
  @MinLength(6, { message: '密码至少6位' })
  @IsNotEmpty({ message: '密码不能为空' })
  password: string;

  @IsEnum(Role, { message: '无效的角色类型' })
  @IsNotEmpty({ message: '角色不能为空' })
  role: Role;

  @IsString()
  @IsOptional()
  collegeId?: string;
}

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  @IsOptional()
  email?: string;

  @IsString()
  @MinLength(6, { message: '密码至少6位' })
  @IsOptional()
  password?: string;

  @IsEnum(Role, { message: '无效的角色类型' })
  @IsOptional()
  role?: Role;

  @IsString()
  @IsOptional()
  collegeId?: string;
}
