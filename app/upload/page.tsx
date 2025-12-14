'use client'

import { useState } from 'react'
import Link from 'next/link'
import { parseCitiesExcel, parseSalariesExcel } from '@/lib/excel-parser'
import { uploadCitiesData, uploadSalariesData } from '@/lib/data-operations'
import { calculateSocialInsurance } from '@/lib/calculations'

export default function UploadPage() {
  // 强制动态渲染
  void Promise.resolve()
  const [isUploading, setIsUploading] = useState(false)
  const [isCalculating, setIsCalculating] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null)

  // 处理城市数据上传
  const handleCitiesUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setMessage({ type: 'info', text: '正在解析城市标准数据...' })

    try {
      const { cities, errors } = await parseCitiesExcel(file)

      if (errors.length > 0) {
        setMessage({
          type: 'error',
          text: `解析错误：${errors.join(', ')}`
        })
        return
      }

      const result = await uploadCitiesData(cities)

      if (result.success) {
        setMessage({ type: 'success', text: result.message })
      } else {
        setMessage({ type: 'error', text: result.message })
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: `上传失败：${error instanceof Error ? error.message : '未知错误'}`
      })
    } finally {
      setIsUploading(false)
    }

    // 清空文件输入
    event.target.value = ''
  }

  // 处理工资数据上传
  const handleSalariesUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setMessage({ type: 'info', text: '正在解析工资数据...' })

    try {
      const { salaries, errors } = await parseSalariesExcel(file)

      if (errors.length > 0) {
        setMessage({
          type: 'error',
          text: `解析错误：${errors.join(', ')}`
        })
        return
      }

      const result = await uploadSalariesData(salaries)

      if (result.success) {
        setMessage({ type: 'success', text: result.message })
      } else {
        setMessage({ type: 'error', text: result.message })
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: `上传失败：${error instanceof Error ? error.message : '未知错误'}`
      })
    } finally {
      setIsUploading(false)
    }

    // 清空文件输入
    event.target.value = ''
  }

  // 处理社保计算
  const handleCalculate = async () => {
    setIsCalculating(true)
    setMessage({ type: 'info', text: '正在执行社保计算...' })

    try {
      const result = await calculateSocialInsurance()

      if (result.success) {
        setMessage({ type: 'success', text: result.message })
      } else {
        setMessage({ type: 'error', text: result.message })
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: `计算失败：${error instanceof Error ? error.message : '未知错误'}`
      })
    } finally {
      setIsCalculating(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* 页面标题 */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              数据管理中心
            </h1>
            <p className="text-xl text-gray-600">
              上传数据并执行社保费用计算
            </p>
            <Link href="/" className="inline-block mt-4 text-blue-600 hover:text-blue-800 underline">
              ← 返回主页
            </Link>
          </div>

          {/* 消息提示 */}
          {message && (
            <div className={`mb-8 p-4 rounded-lg ${
              message.type === 'success' ? 'bg-green-100 text-green-800' :
              message.type === 'error' ? 'bg-red-100 text-red-800' :
              'bg-blue-100 text-blue-800'
            }`}>
              {message.text}
            </div>
          )}

          {/* 功能按钮 */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* 上传城市数据 */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                上传城市标准数据
              </h2>
              <p className="text-gray-600 mb-6">
                Excel文件格式：城市名、年份、基数下限、基数上限、缴纳比例
              </p>
              <label className="block">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleCitiesUpload}
                  disabled={isUploading || isCalculating}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100
                    disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </label>
            </div>

            {/* 上传工资数据 */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                上传员工工资数据
              </h2>
              <p className="text-gray-600 mb-6">
                Excel文件格式：员工工号、员工姓名、年月(YYYYMM)、工资金额
              </p>
              <label className="block">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleSalariesUpload}
                  disabled={isUploading || isCalculating}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100
                    disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </label>
            </div>
          </div>

          {/* 执行计算按钮 */}
          <div className="text-center">
            <button
              onClick={handleCalculate}
              disabled={isUploading || isCalculating}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-4 px-8 rounded-lg text-lg transition-colors disabled:cursor-not-allowed"
            >
              {isCalculating ? '正在计算中...' : '执行计算并存储结果'}
            </button>
          </div>

          {/* 使用说明 */}
          <div className="mt-12 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-yellow-800 mb-2">使用说明</h3>
            <ul className="text-yellow-700 space-y-1 text-sm">
              <li>1. 先上传城市标准数据（必须包含佛山的社保标准）</li>
              <li>2. 再上传员工工资数据</li>
              <li>3. 点击&quot;执行计算并存储结果&quot;按钮</li>
              <li>4. 前往结果页查看计算结果</li>
              <li>注意：每次上传会覆盖现有数据</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  )
}