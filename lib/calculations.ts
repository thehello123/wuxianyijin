import { supabase, City, Salary, Result } from './supabase'

// 计算社保费用
export async function calculateSocialInsurance(): Promise<{ success: boolean; message: string }> {
  try {
    // 检查是否是有效的占位符配置
    if (process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://placeholder.supabase.co') {
      return { success: false, message: '请配置有效的 Supabase 连接信息' }
    }

    // 1. 获取所有工资数据
    const { data: salaries, error: salariesError } = await supabase
      .from('salaries')
      .select('*')

    if (salariesError) {
      return { success: false, message: `获���工资数据失败: ${salariesError.message}` }
    }

    if (!salaries || salaries.length === 0) {
      return { success: false, message: '没有找到工资数据' }
    }

    // 2. 按员工分组计算平均工资
    const employeeMap = new Map<string, number[]>()

    salaries.forEach((salary: Salary) => {
      if (!employeeMap.has(salary.employee_name)) {
        employeeMap.set(salary.employee_name, [])
      }
      employeeMap.get(salary.employee_name)!.push(salary.salary_amount)
    })

    // 3. 获取佛山的社保标准
    const { data: cityData, error: cityError } = await supabase
      .from('cities')
      .select('*')
      .eq('city_name', '佛山')
      .single()

    if (cityError || !cityData) {
      return { success: false, message: '获取佛山社保标准失败，请先上传城市标准数据' }
    }

    const { base_min, base_max, rate } = cityData

    // 4. 计算每位员工的缴费基数和应缴金额
    const results: Omit<Result, 'id'>[] = []

    employeeMap.forEach((salaryList, employeeName) => {
      // 计算年度月平均工资
      const avgSalary = salaryList.reduce((sum, salary) => sum + salary, 0) / salaryList.length

      // 确定缴费基数
      let contributionBase: number
      if (avgSalary < base_min) {
        contributionBase = base_min
      } else if (avgSalary > base_max) {
        contributionBase = base_max
      } else {
        contributionBase = avgSalary
      }

      // 计算公司应缴金额
      const companyFee = contributionBase * rate

      results.push({
        employee_name: employeeName,
        avg_salary: Math.round(avgSalary * 100) / 100, // 保留两位小数
        contribution_base: Math.round(contributionBase * 100) / 100,
        company_fee: Math.round(companyFee * 100) / 100
      })
    })

    // 5. 清空现有结果表（覆盖模式）
    const { error: deleteError } = await supabase
      .from('results')
      .delete()
      .neq('id', 0) // 删除所有记录

    if (deleteError) {
      return { success: false, message: `清空结果表失败: ${deleteError.message}` }
    }

    // 6. 插入新的计算结果
    const { error: insertError } = await supabase
      .from('results')
      .insert(results)

    if (insertError) {
      return { success: false, message: `保存计算结果失败: ${insertError.message}` }
    }

    return {
      success: true,
      message: `成功计算并保存了 ${results.length} 位员工的社保费用`
    }

  } catch (error) {
    return {
      success: false,
      message: `计算过程中出现错误: ${error instanceof Error ? error.message : '未知错误'}`
    }
  }
}

// 获取计算结果
export async function getCalculationResults(): Promise<Result[]> {
  try {
    // 检查是否是有效的占位符配置
    if (process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://placeholder.supabase.co') {
      return []
    }

    const { data, error } = await supabase
      .from('results')
      .select('*')
      .order('employee_name', { ascending: true })

    if (error) {
      console.error('获取计算结果失败:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('获取计算结果时出现错误:', error)
    return []
  }
}