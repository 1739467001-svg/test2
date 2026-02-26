# 研究生教学督导系统 - 后端服务

基于 Nest.js + Prisma + PostgreSQL 构建的研究生教学督导系统后端 API 服务。

## 技术栈

- **框架**: Nest.js 11.x
- **ORM**: Prisma 5.x
- **数据库**: PostgreSQL 16.x
- **认证**: JWT + Passport
- **文件处理**: Multer + xlsx

## 快速开始

### 1. 安装依赖

```bash
cd backend
npm install
```

### 2. 配置环境变量

复制 `.env` 文件并修改配置：

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/supervision_db"
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h
APP_PORT=3000
```

### 3. 启动数据库

使用 Docker Compose 启动 PostgreSQL：

```bash
docker-compose up -d db
```

### 4. 初始化数据库

```bash
# 生成 Prisma Client
npx prisma generate

# 运行数据库迁移
npx prisma migrate dev

# 初始化种子数据
npx prisma db seed
```

### 5. 启动开发服务器

```bash
npm run start:dev
```

服务将在 http://localhost:3000 启动。

## API 接口

### 认证接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/v1/auth/login | 用户登录 |
| GET | /api/v1/auth/me | 获取当前用户信息 |

### 课程接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/v1/courses | 获取课程列表 |
| GET | /api/v1/courses/:id | 获取课程详情 |
| GET | /api/v1/courses/calendar | 获取课程日历 |
| POST | /api/v1/courses/import | 导入Excel课表 |

### 督导评价接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/v1/supervisions | 获取评价列表 |
| POST | /api/v1/supervisions | 创建听课记录 |
| PATCH | /api/v1/supervisions/:id | 更新评价 |
| POST | /api/v1/supervisions/:id/submit | 提交评价 |
| GET | /api/v1/supervisions/task-progress | 获取任务进度 |

### 管理接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET/POST/PATCH/DELETE | /api/v1/admin/users | 用户管理 |
| GET/POST/PATCH/DELETE | /api/v1/admin/colleges | 学院管理 |
| GET/POST/PATCH/DELETE | /api/v1/admin/common-problems | 常见问题管理 |
| GET/POST | /api/v1/admin/semester-task | 学期任务配置 |

### 报表接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/v1/reports/dashboard | 仪表盘数据 |
| GET | /api/v1/reports/supervisor-stats | 督导统计 |
| GET | /api/v1/reports/college-stats | 学院统计 |
| GET | /api/v1/reports/export | 导出报表 |

## 测试账号

| 角色 | 邮箱 | 密码 |
|------|------|------|
| 超级管理员 | admin@university.edu.cn | admin123 |
| 督导老师 | zhang@university.edu.cn | supervisor123 |
| 授课教师 | li@university.edu.cn | instructor123 |
| 教学秘书 | wang@university.edu.cn | secretary123 |

## Docker 部署

```bash
# 构建并启动所有服务
docker-compose up -d --build

# 运行数据库迁移
docker exec supervision-backend npx prisma migrate deploy

# 初始化数据
docker exec supervision-backend npx prisma db seed
```

## 项目结构

```
src/
├── auth/           # 认证模块
├── users/          # 用户模块
├── courses/        # 课程模块
├── supervisions/   # 督导评价模块
├── admin/          # 管理模块
├── reports/        # 报表模块
├── prisma/         # Prisma 服务
└── common/         # 公共模块
    ├── decorators/ # 装饰器
    ├── guards/     # 守卫
    └── filters/    # 过滤器
```
