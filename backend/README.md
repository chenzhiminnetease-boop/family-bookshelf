# 家庭书架后端 API

## 功能特性

- 🔐 JWT 认证与密码加密
- ✅ Zod 请求参数验证
- 🗄️ Redis 缓存优化
- 📊 阅读统计数据
- 🧪 Vitest 单元测试
- 📚 Swagger API 文档

## 项目结构

```
src/
├── config/         # 配置文件
├── plugins/        # Fastify 插件
│   ├── auth.ts     # JWT 认证
│   ├── error-handler.ts  # 错误处理
│   └── validate.ts # Zod 验证
├── routes/         # API 路由
│   ├── auth.ts     # 认证相关
│   ├── books.ts    # 图书相关
│   ├── reviews.ts  # 书评相关
│   └── stats.ts    # 统计数据
├── services/       # 业务逻辑
│   ├── auth.ts
│   ├── book.ts
│   ├── review.ts
│   └── stats.ts
├── types/          # TypeScript 类型
│   ├── index.ts
│   └── schemas.ts  # Zod 验证模式
└── utils/          # 工具函数
    ├── cache.ts    # Redis 缓存
    ├── password.ts # 密码处理
    └── response.ts # 响应格式
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件
```

### 3. 初始化数据库

```bash
psql -U postgres -d family_bookshelf -f init.sql
```

### 4. 启动服务

```bash
# 开发模式
npm run dev

# 生产模式
npm run build
npm start
```

## API 接口

### 认证

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/auth/me` | 获取当前用户 |
| POST | `/api/auth/families` | 创建家庭 |
| POST | `/api/auth/families/join` | 加入家庭 |
| GET | `/api/auth/families/:id/members` | 获取家庭成员 |
| POST | `/api/auth/refresh` | 刷新 Token |

### 图书

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/books/search?q=xxx` | 搜索图书 |
| GET | `/api/books?family_id=xxx` | 获取家庭图书列表 |
| POST | `/api/books` | 添加图书 |
| GET | `/api/books/:id` | 获取图书详情 |
| PUT | `/api/books/:id` | 更新图书 |
| DELETE | `/api/books/:id` | 删除图书 |

### 我的书单

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/books/my-books/list` | 获取我的阅读列表 |
| POST | `/api/books/my-books` | 添加图书到我的书单 |
| PUT | `/api/books/my-books/:id` | 更新阅读进度 |

### 书评

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/books/:bookId/reviews` | 获取图书书评 |
| POST | `/api/books/:bookId/reviews` | 添加书评 |
| PUT | `/api/reviews/:id` | 更新书评 |
| DELETE | `/api/reviews/:id` | 删除书评 |
| GET | `/api/books/:bookId/my-review` | 获取我对图书的书评 |

### 统计数据

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/stats/family?family_id=xxx&period=month` | 家庭统计 |
| GET | `/api/stats/me` | 个人统计 |
| GET | `/api/stats/leaderboard?period=month` | 阅读排行榜 |
| GET | `/api/stats/recent-books` | 最近添加图书 |
| GET | `/api/stats/progress-distribution` | 阅读进度分布 |

## 认证

所有 API（除登录/注册外）都需要在请求头中携带 JWT Token：

```
Authorization: Bearer <your_jwt_token>
```

## 响应格式

### 成功响应

```json
{
  "success": true,
  "data": { ... },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

### 错误响应

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": {
      "body": ["username: Required"]
    }
  }
}
```

## 测试

```bash
# 运行测试
npm test

# 覆盖率报告
npm run test:coverage
```

## 环境变量

| 变量名 | 描述 | 默认值 |
|--------|------|--------|
| PORT | 服务器端口 | 3000 |
| DB_HOST | 数据库主机 | localhost |
| DB_PORT | 数据库端口 | 5432 |
| DB_NAME | 数据库名称 | family_bookshelf |
| DB_USER | 数据库用户 | postgres |
| DB_PASSWORD | 数据库密码 | - |
| JWT_SECRET | JWT 密钥 | - |
| REDIS_HOST | Redis 主机 | localhost |
| REDIS_PORT | Redis 端口 | 6379 |
| BCRYPT_SALT_ROUNDS | 密码加密强度 | 12 |

## 性能优化

### 数据库索引

- `idx_books_family` - 按家庭查询图书
- `idx_books_family_created` - 按创建时间排序
- `idx_user_books_user_status` - 用户图书状态查询
- `idx_reviews_book_created` - 书评排序

### Redis 缓存

- 图书列表缓存 2 分钟
- 统计数据缓存 1 分钟
- 书评列表缓存 2 分钟

## 部署

### Docker

```bash
docker-compose up -d
```

### 手动部署

1. 安装 Node.js 18+
2. 安装 PostgreSQL 14+
3. 安装 Redis (可选)
4. 配置环境变量
5. 运行 `npm run build`
6. 运行 `npm start`
