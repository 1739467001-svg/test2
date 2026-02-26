FROM node:20-alpine

WORKDIR /app

# 复制 package 文件
COPY package*.json ./
COPY prisma ./prisma/

# 安装所有依赖（包括 devDependencies 用于构建）
RUN npm ci

# 生成 Prisma Client
RUN npx prisma generate

# 复制源代码
COPY . .

# 构建项目
RUN npm run build

# 删除 devDependencies，只保留生产依赖
RUN npm prune --production

EXPOSE 3000

CMD ["npm", "run", "start:prod"]
