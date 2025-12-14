import { supabase, City, Salary } from './supabase'

// 上传城市标准数据
export async function uploadCitiesData(cities: Omit<City, 'id'>[]): Promise<{ success: boolean; message: string }> {
  try {
    // 检查是否是有效的占位符配置
    if (process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://placeholder.supabase.co') {
      return { success: false, message: '请配置有效的 Supabase 连接信息' }
    }

    // 先���空现有数据（覆盖模式）
    const { error: deleteError } = await supabase
      .from('cities')
      .delete()
      .neq('id', 0)

    if (deleteError) {
      return { success: false, message: `清空城市数据失败: ${deleteError.message}` }
    }

    // 添加调试信息
    console.log('准备插入的城市数据:', cities)

    // 插入新数据
    const { error: insertError } = await supabase
      .from('cities')
      .insert(cities)

    if (insertError) {
      return { success: false, message: `插入城市数据失败: ${insertError.message}` }
    }

    return {
      success: true,
      message: `成功上传 ${cities.length} 条城市标准数据`
    }
  } catch (error) {
    return {
      success: false,
      message: `上传城市数据时出现错误: ${error instanceof Error ? error.message : '未知错误'}`
    }
  }
}

// 上传工资数据
export async function uploadSalariesData(salaries: Omit<Salary, 'id'>[]): Promise<{ success: boolean; message: string }> {
  try {
    // 检查是否是有效的占位符配置
    if (process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://placeholder.supabase.co') {
      return { success: false, message: '请配置有效的 Supabase 连接信息' }
    }

    // 先清空现有数据（覆盖模式）
    const { error: deleteError } = await supabase
      .from('salaries')
      .delete()
      .neq('id', 0)

    if (deleteError) {
      return { success: false, message: `清空工资数据失败: ${deleteError.message}` }
    }

    // 插入新数据
    const { error: insertError } = await supabase
      .from('salaries')
      .insert(salaries)

    if (insertError) {
      return { success: false, message: `插入工资数据失败: ${insertError.message}` }
    }

    return {
      success: true,
      message: `成功上传 ${salaries.length} 条工资数据`
    }
  } catch (error) {
    return {
      success: false,
      message: `上传工资数据时出现错误: ${error instanceof Error ? error.message : '未知错误'}`
    }
  }
}

// 检查是否有数据
export async function checkDataExists(): Promise<{ cities: boolean; salaries: boolean; results: boolean }> {
  try {
    // 检查是否是有效的占位符配置
    if (process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://placeholder.supabase.co') {
      return { cities: false, salaries: false, results: false }
    }

    const [citiesCount, salariesCount, resultsCount] = await Promise.all([
      supabase.from('cities').select('id', { count: 'exact', head: true }),
      supabase.from('salaries').select('id', { count: 'exact', head: true }),
      supabase.from('results').select('id', { count: 'exact', head: true })
    ])

    return {
      cities: (citiesCount.count || 0) > 0,
      salaries: (salariesCount.count || 0) > 0,
      results: (resultsCount.count || 0) > 0
    }
  } catch (error) {
    console.error('检查数据状态时出错:', error)
    return { cities: false, salaries: false, results: false }
  }
}