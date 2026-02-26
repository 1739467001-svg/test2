# 研究生教学督导系统 - 部署指南

## 目录结构
```
supervision-deploy/
├── backend/          # 后端 NestJS 项目
├── frontend/         # 前端 React 项目
├── nginx/            # Nginx 配置
├── docker-compose.yml
├── .env.example
└── README.md
```

## 部署方式一：Docker Compose（推荐）

### 1. 上传到服务器
将整个 `supervision-deploy` 文件夹上传到云服务器

### 2. 配置环境变量
```bash
cd supervision-deploy
cp .env.example .env
```

编辑 `.env` 文件，设置安全的密码：
```
DB_USER=postgres
DB_PASSWORD=你的数据库密码
DB_NAME=supervision_db
JWT_SECRET=你的JWT密钥（建议32位以上随机字符串）
JWT_EXPIRES_IN=24h
APP_PORT=80
```

### 3. 构建前端
```bash
cd frontend
npm install
npm run build
cd ..
```

### 4. 启动服务
```bash
docker compose up -d --build
```

### 5. 初始化数据库
```bash
# 运行数据库迁移
docker exec supervision-backend npx prisma migrate deploy

# 初始化种子数据（学院、测试账号等）
docker exec supervision-backend npx prisma db seed
```

### 6. 验证部署
访问 `http://服务器IP` 应该能看到登录页面

---

## 部署方式二：手动部署（无 Docker）

适用于不支持 Docker 的环境。

### 1. 安装依赖
确保服务器已安装：
- Node.js 20+
- PostgreSQL 16+
- Nginx

### 2. 配置数据库
```bash
# 创建数据库
sudo -u postgres psql
CREATE DATABASE supervision_db;
CREATE USER supervision_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE supervision_db TO supervision_user;
\q
```

### 3. 部署后端
```bash
cd backend

# 创建环境变量文件
cat > .env << EOF
DATABASE_URL=postgresql://supervision_user:your_password@localhost:5432/supervision_db
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h
APP_PORT=3000
EOF

# 安装依赖并构建
npm install
npx prisma generate
npm run build

# 运行数据库迁移
npx prisma migrate deploy

# 初始化种子数据
npx prisma db seed

# 启动后端（使用 PM2 管理进程）
npm install -g pm2
pm2 start dist/main.js --name supervision-backend
```

### 4. 部署前端
```bash
cd frontend

# 安装依赖并构建
npm install
npm run build

# 使用 serve 托管静态文件
npm install -g serve
pm2 start "serve -s dist -l 3001" --name supervision-frontend
```

### 5. 配置 Nginx
```bash
sudo nano /etc/nginx/sites-available/supervision
```

写入以下配置：
```nginx
server {
    listen 80;
    server_name your_domain_or_ip;

    # 前端静态资源
    location / {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # 后端 API 反向代理
    location /api/ {
        proxy_pass http://localhost:3000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 10M;
    }
}
```

启用配置：
```bash
sudo ln -s /etc/nginx/sites-available/supervision /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## 部署方式三：Railway 平台部署

适用于 Railway、Render 等 PaaS 平台。

### 1. 创建 Railway 项目

登录 [Railway](https://railway.app)，创建新项目。

### 2. 添加 PostgreSQL 数据库

在项目中点击 "New" → "Database" → "PostgreSQL"

### 3. 部署后端服务

```bash
# 方式一：通过 Railway CLI
cd backend
railway link
railway up

# 方式二：通过 GitHub 连接
# 在 Railway 控制台选择 "Deploy from GitHub repo"
# 设置 Root Directory 为 "backend"
```

配置环境变量（在 Railway 控制台 Variables 中设置）：
```
DATABASE_URL=${{Postgres.DATABASE_URL}}
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h
APP_PORT=3000
```

### 4. 部署前端服务

```bash
cd frontend
railway link
railway up
```

配置环境变量：
```
VITE_API_URL=https://your-backend-service.railway.app
```

### 5. 运行数据库迁移

在后端服务的 Settings 中，设置 Deploy Command：
```bash
npx prisma migrate deploy && npm run start:prod
```

或通过 Railway CLI 执行：
```bash
railway run npx prisma migrate deploy
railway run npx prisma db seed
```

### Railway 项目结构

```
Railway Project
├── PostgreSQL (Database)
├── Backend Service (backend/)
│   └── 环境变量: DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN
└── Frontend Service (frontend/)
    └── 环境变量: VITE_API_URL
```

---

## 测试账号
| 角色 | 邮箱 | 密码 |
|------|------|------|
| 超级管理员 | admin@university.edu.cn | admin123 |
| 督导老师 | zhang@university.edu.cn | supervisor123 |
| 授课教师 | li@university.edu.cn | instructor123 |
| 教学秘书 | wang@university.edu.cn | secretary123 |

## 常用命令

### 查看日志（Docker）
```bash
docker compose logs -f backend
docker compose logs -f nginx
```

### 查看日志（PM2）
```bash
pm2 logs supervision-backend
pm2 logs supervision-frontend
```

### 重启服务
```bash
# Docker
docker compose restart

# PM2
pm2 restart all
```

### 停止服务
```bash
# Docker
docker compose down

# PM2
pm2 stop all
```

## 数据备份
```bash
# 备份数据库（Docker）
docker exec supervision-db pg_dump -U postgres supervision_db > backup.sql

# 备份数据库（手动部署）
pg_dump -U supervision_user supervision_db > backup.sql

# 恢复数据库
psql -U supervision_user supervision_db < backup.sql
```

## 注意事项
1. 生产环境务必修改默认密码
2. JWT_SECRET 建议使用随机生成的长字符串
3. 建议配置 HTTPS（可使用 Let's Encrypt）
4. 定期备份数据库
