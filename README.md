# 五险一金计算器

一个基于 Next.js + Supabase 构建的企业员工社保公积金费用计算工具。

## 功能特点

- 📊 **数据上传**：支持 Excel 文件上传城市社保标准和员工工资数据
- 🧮 **智能计算**：基于社保标准自动计算公司应缴费用
- 📋 **结果展示**：清晰的表格展示所有计算结果和统计信息
- 🔄 **覆盖模式**：支持数据覆盖更新，确保数据准确性

## 技术栈

- **前端框架**：Next.js 14 (App Router)
- **UI 样式**：Tailwind CSS
- **数据库**：Supabase
- **Excel 处理**：xlsx
- **语言**：TypeScript

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 Supabase

1. 在 [Supabase](https://supabase.com) 创建新项目
2. 在项目设置中获取 URL 和 API 密钥
3. 复制 `.env.local` 文件并填入你的 Supabase 配置：

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. 创建数据库表

在 Supabase SQL 编辑器中执行以下 SQL 语句：

```sql
-- 城市标准表
CREATE TABLE cities (
  id SERIAL PRIMARY KEY,
  city_name TEXT NOT NULL,
  year TEXT NOT NULL,
  base_min INTEGER NOT NULL,
  base_max INTEGER NOT NULL,
  rate FLOAT NOT NULL
);

-- 员工工资表
CREATE TABLE salaries (
  id SERIAL PRIMARY KEY,
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  month TEXT NOT NULL,
  salary_amount INTEGER NOT NULL
);

-- 计算结果表
CREATE TABLE results (
  id SERIAL PRIMARY KEY,
  employee_name TEXT NOT NULL,
  avg_salary FLOAT NOT NULL,
  contribution_base FLOAT NOT NULL,
  company_fee FLOAT NOT NULL
);
```

### 4. 运行开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看应用。

## 使用说明

### 数据格式要求

#### 城市标准数据 (Excel)
| 列名 | 说明 | 示例 |
|------|------|------|
| 城市名 | 城市名称 | 佛山 |
| 年份 | 年份 | 2024 |
| 基数下限 | 社保缴费基数下限 | 3958 |
| 基数上限 | 社保缴费基数上限 | 21063 |
| 缴纳比例 | 综合缴纳比例 | 0.15 |

#### 员工工资数据 (Excel)
| 列名 | 说明 | 示例 |
|------|------|------|
| 员工工号 | 员工唯一标识 | E001 |
| 员工姓名 | 员工姓名 | 张三 |
| 年月 | 年份月份 (YYYYMM) | 202401 |
| 工资金额 | 当月工资金额 | 8000 |

### 操作流程

1. **上传数据**
   - 访问 `/upload` 页面
   - 先上传城市标准数据（必须包含佛山）
   - 再上传员工工资数据

2. **执行计算**
   - 点击"执行计算并存储结果"按钮
   - 系统将自动计算每位员工的社保费用

3. **查看结果**
   - 访问 `/results` 页面
   - 查看详细的计算结果和统计信息

## 计算规则

1. 按员工姓名分组，计算年度月平均工资
2. 使用佛山社保标准确定缴费基数：
   - 平均工资 < 基数下限 → 使用基数下限
   - 平均工资 > 基数上限 → 使用基数上限
   - 区间内 → 使用实际平均工资
3. 公司应缴金额 = 缴费基数 × 缴纳比例

## 部署

### 构建生产版本

```bash
npm run build
npm start
```

### 推荐部署平台

- **Vercel**：与 Next.js 完美集成，推荐使用
- **Netlify**：支持 Next.js 静态导出
- **自定义服务器**：使用 Docker 或 PM2 部署

## 项目结构

```
├── app/                    # Next.js App Router 页面
│   ├── globals.css        # 全局样式
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 主页
│   ├── upload/            # 上传页面
│   └── results/           # 结果页面
├── lib/                   # 工具函数库
│   ├── supabase.ts        # Supabase 客户端和类型定义
│   ├── excel-parser.ts    # Excel 文件解析
│   ├── calculations.ts    # 社保计算逻辑
│   └── data-operations.ts # 数据库操作
├── public/                # 静态资源
├── .env.local            # 环境变量（需要手动创建）
└── package.json          # 项目依赖配置
```

## 注意事项

1. **数据覆盖**：每次上传新数据会清空原有数据
2. **城市固定**：目前固定使用佛山社保标准
3. **文件格式**：仅支持 `.xlsx` 和 `.xls` 格式的 Excel 文件
4. **数据验证**：上传前请确保数据格式正确，避免解析错误

## 常见问题

### Q: 上传 Excel 文件时提示解析错误？
A: 请检查文件格式是否正确，确保包含必要的列且数据格式符合要求。

### Q: 计算结果为空？
A: 请确保已上传城市标准数据（包含佛山）和员工工资数据，然后重新执行计算。

### Q: 如何修改社保标准？
A: 重新上传城市标准数据，系统会使用最新的标准进行计算。

## 许可证

MIT License