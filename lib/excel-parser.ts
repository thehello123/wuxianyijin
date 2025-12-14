import * as XLSX from 'xlsx'
import { City, Salary } from './supabase'

export interface ParsedCitiesData {
  cities: Omit<City, 'id'>[]
  errors: string[]
}

export interface ParsedSalariesData {
  salaries: Omit<Salary, 'id'>[]
  errors: string[]
}

// 解析城市标准数据
export function parseCitiesExcel(file: File): Promise<ParsedCitiesData> {
  return new Promise((resolve) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = XLSX.read(data, { type: 'binary' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][]

        const cities: Omit<City, 'id'>[] = []
        const errors: string[] = []

        if (jsonData.length < 2) {
          resolve({ cities: [], errors: ['Excel文件至少需要包含表头和一行数据'] })
          return
        }

        // 分析表头，确定列的顺序
        const header = jsonData[0].map((h: any) => String(h || '').trim().toLowerCase())
        console.log('Excel表头:', header)

        // 期望的列名（支持多种可能的表达方式）
        const expectedColumns = {
          city_name: ['城市名', '城市', 'city', 'city_name'],
          year: ['年份', '年', 'year', '年度'],
          base_min: ['基数下限', '下限', 'min', 'base_min', '缴费基数下限'],
          base_max: ['基数上限', '上限', 'max', 'base_max', '缴费基数上限'],
          rate: ['缴纳比例', '比例', 'rate', '费率', '缴费比例']
        }

        // 创建列名到索引的映射
        const columnMapping: Record<string, number> = {}

        for (const [key, possibleNames] of Object.entries(expectedColumns)) {
          const index = header.findIndex(h =>
            possibleNames.some(name => h.includes(name))
          )
          if (index !== -1) {
            columnMapping[key] = index
          }
        }

        console.log('列映射:', columnMapping)

        // 检查是否找到了所有必需的列
        const requiredColumns = ['city_name', 'year', 'base_min', 'base_max', 'rate']
        const missingColumns = requiredColumns.filter(col => !(col in columnMapping))

        if (missingColumns.length > 0) {
          resolve({
            cities: [],
            errors: [`无法找到必需的列: ${missingColumns.join(', ')}。请确保Excel文件包含正确的表头。`]
          })
          return
        }

        // 跳过表头，从第二行开始解析
        for (let i = 1; i < jsonData.length; i++) {
          const row = jsonData[i]

          if (!row || row.length === 0) continue

          try {
            // 使用列映射来获取数据
            const city_name = String(row[columnMapping.city_name] || '').trim()
            const year = String(row[columnMapping.year] || '').trim()
            const base_min = Math.round(Number(row[columnMapping.base_min]) || 0)
            const base_max = Math.round(Number(row[columnMapping.base_max]) || 0)

            // 处理比例字段，支持百分比格式
            let rateValue = Number(row[columnMapping.rate]) || 0
            const rateStr = String(row[columnMapping.rate] || '').trim()

            // 如果是百分比格式（如 15%），转换为小数（如 0.15）
            if (rateStr.endsWith('%')) {
              const percentValue = parseFloat(rateStr.replace('%', ''))
              rateValue = percentValue / 100
            }

            const city: Omit<City, 'id'> = {
              city_name,
              year,
              base_min,
              base_max,
              rate: Number(rateValue.toFixed(4)) // 保留4位小数，避免浮点精度问题
            }

            console.log(`解析第${i + 1}行数据:`, city)

            // 验证必填字段
            if (!city.city_name || !city.year || city.base_min <= 0 || city.base_max <= 0 || city.rate <= 0) {
              errors.push(`第${i + 1}行数据不完整或无效`)
              continue
            }

            cities.push(city)
          } catch (error) {
            errors.push(`第${i + 1}行解析失败`)
          }
        }

        resolve({ cities, errors })
      } catch (error) {
        resolve({ cities: [], errors: ['文件解析失败'] })
      }
    }

    reader.onerror = () => {
      resolve({ cities: [], errors: ['文件读取失败'] })
    }

    reader.readAsBinaryString(file)
  })
}

// 解析工资数据
export function parseSalariesExcel(file: File): Promise<ParsedSalariesData> {
  return new Promise((resolve) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = XLSX.read(data, { type: 'binary' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][]

        const salaries: Omit<Salary, 'id'>[] = []
        const errors: string[] = []

        // 跳过表头，从第二行开始解析
        for (let i = 1; i < jsonData.length; i++) {
          const row = jsonData[i]

          if (!row || row.length === 0) continue

          try {
            const salary: Omit<Salary, 'id'> = {
              employee_id: String(row[0] || ''),
              employee_name: String(row[1] || ''),
              month: String(row[2] || ''),
              salary_amount: Number(row[3]) || 0
            }

            // 验证必填字段
            if (!salary.employee_id || !salary.employee_name || !salary.month || salary.salary_amount <= 0) {
              errors.push(`第${i + 1}行数据不完整或无效`)
              continue
            }

            // 验证月份格式 (YYYYMM)
            if (!/^\d{6}$/.test(salary.month)) {
              errors.push(`第${i + 1}行月份格式错误，应为YYYYMM格式`)
              continue
            }

            salaries.push(salary)
          } catch (error) {
            errors.push(`第${i + 1}行解析失败`)
          }
        }

        resolve({ salaries, errors })
      } catch (error) {
        resolve({ salaries: [], errors: ['文件解析失败'] })
      }
    }

    reader.onerror = () => {
      resolve({ salaries: [], errors: ['文件读取失败'] })
    }

    reader.readAsBinaryString(file)
  })
}