
# 五险一金计算器项目 - 上下文管理中枢

## 项目目标
构建一个基于Next.js + Supabase的"五险一金"计算器Web应用，实现员工社保公积金费用的自动化计算。

## 技术栈
- **前端**: Next.js (App Router) + Tailwind CSS
- **后端**: Supabase (数据库 + API)
- **数据处理**: xlsx库（Excel文件解析）

## 数据库表结构

### cities 表 - 城市社保标准
```sql
- id (主键)
- city_name (城市名，固定为"佛山")
- year (年份)
- base_min (社保基数下限)
- base_max (社保基数上限)
- rate (综合缴纳比例，如0.15)
```

### salaries �� - 员工工资数据
```sql
- id (主键)
- employee_id (员工工号)
- employee_name (员工姓名)
- month (年月，YYYYMM格式)
- salary_amount (当月工资金额)
```

### results 表 - 计算结果
```sql
- id (主键)
- employee_name (员工姓名)
- avg_salary (年度月平均工资)
- contribution_base (最终缴费基数)
- company_fee (公司应缴纳金额)
```

## 核心计算逻辑
1. 按员工分组计算年度月平均工资
2. 使用佛山社保标准确定缴费基数
   - 低于下限 → 使用下限
   - 高于上限 → 使用上限
   - 区间内 → 使用实际工资
3. 计算公司应缴费用 = 缴费基数 × 缴纳比例

## 页面功能
1. **主页** (/) - 导航中心，两个功能卡片
2. **上传页** (/upload) - 数据上传和计算触发
3. **结果页** (/results) - 表格展示计算结果

## 重要规则
- 固定使用佛山社保标准
- 数据上传采用覆盖模式
- cities和salaries分别上传
- 所有金额以整数存储

## 开发进度跟踪
[ ] 环境搭建
[ ] 数据库创建
[ ] 核心功能开发
[ ] 前端页面实现
[ ] 集成测试
[ ] 部署上线

## 关键文件
- `lib/supabase.ts` - 数据库连接
- `lib/calculations.ts` - 计算逻辑
- `lib/excel-parser.ts` - Excel解析
- `app/page.tsx` - 主页
- `app/upload/page.tsx` - 上传页
- `app/results/page.tsx` - 结果页