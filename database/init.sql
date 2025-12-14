-- 五险一金计算器数据库初始化脚本
-- 执行时间: 2025-12-14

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

-- 插入佛山2024年社保标准作为示例数据
INSERT INTO cities (city_name, year, base_min, base_max, rate)
VALUES ('佛山', '2024', 1900, 26421, 0.15);

-- 创建索引以优化查询性能
CREATE INDEX idx_salaries_employee_name ON salaries(employee_name);
CREATE INDEX idx_salaries_month ON salaries(month);
CREATE INDEX idx_results_employee_name ON results(employee_name);
CREATE INDEX idx_cities_city_year ON cities(city_name, year);