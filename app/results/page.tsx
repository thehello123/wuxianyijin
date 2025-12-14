'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getCalculationResults } from '@/lib/calculations'
import { checkDataExists } from '@/lib/data-operations'
import { Result } from '@/lib/supabase'

export default function ResultsPage() {
  // 强制动态渲染
  void Promise.resolve()
  const [results, setResults] = useState<Result[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [dataExists, setDataExists] = useState({ cities: false, salaries: false, results: false })

  // 加载数据
  const loadData = async () => {
    setIsLoading(true)
    try {
      const [resultsData, dataStatus] = await Promise.all([
        getCalculationResults(),
        checkDataExists()
      ])
      setResults(resultsData)
      setDataExists(dataStatus)
    } catch (error) {
      console.error('加载数据失败:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // 格式化金额
  const formatCurrency = (amount: number) => {
    return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  // 计算总计
  const totals = results.reduce(
    (acc, result) => ({
      avgSalary: acc.avgSalary + result.avg_salary,
      contributionBase: acc.contributionBase + result.contribution_base,
      companyFee: acc.companyFee + result.company_fee
    }),
    { avgSalary: 0, contributionBase: 0, companyFee: 0 }
  )

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* 页面标题 */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              计算结果
            </h1>
            <p className="text-xl text-gray-600">
              员工社保公积金费用计算结果
            </p>
            <div className="mt-4 space-x-4">
              <button
                onClick={loadData}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
              >
                {isLoading ? '刷新中...' : '刷新数据'}
              </button>
              <Link href="/" className="inline-block bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors">
                返回主页
              </Link>
            </div>
          </div>

          {/* 数据状态提示 */}
          {!dataExists.cities && (
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800">⚠️ 尚未上传城市标准数据，请先前往上传页面上传数据</p>
            </div>
          )}

          {!dataExists.salaries && dataExists.cities && (
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800">⚠️ 尚未上传工资数据，请先前往上传页面上传数据</p>
            </div>
          )}

          {/* 结果表格 */}
          {results.length > 0 ? (
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="p-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                <h2 className="text-2xl font-semibold mb-2">社保费用计算结果</h2>
                <p className="opacity-90">基于佛山社保标准计算</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">序号</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">员工姓名</th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">平均工资</th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">缴费基数</th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">公司应缴金额</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {results.map((result, index) => (
                      <tr key={result.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{index + 1}</td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{result.employee_name}</td>
                        <td className="px-6 py-4 text-sm text-gray-900 text-right">{formatCurrency(result.avg_salary)}</td>
                        <td className="px-6 py-4 text-sm text-gray-900 text-right">{formatCurrency(result.contribution_base)}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-green-600 text-right">
                          {formatCurrency(result.company_fee)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-gray-100 font-semibold">
                      <td className="px-6 py-4 text-sm text-gray-900" colSpan={2}>合计</td>
                      <td className="px-6 py-4 text-sm text-gray-900 text-right">
                        {formatCurrency(totals.avgSalary)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 text-right">
                        {formatCurrency(totals.contributionBase)}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-green-600 text-right">
                        {formatCurrency(totals.companyFee)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 统计信息 */}
              <div className="p-6 bg-gray-50 border-t">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">员工人数</p>
                    <p className="text-2xl font-bold text-gray-900">{results.length}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">平均工资</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(totals.avgSalary / results.length)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">平均缴费基数</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(totals.contributionBase / results.length)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">公司月总支出</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(totals.companyFee)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            !isLoading && dataExists.results && (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v1a3 3 0 003 3h0a3 3 0 003-3v-1m3-10V4a3 3 0 00-3-3H9a3 3 0 00-3 3v3m0 0V14a3 3 0 003 3h6a3 3 0 003-3V7M9 7h6" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">暂无计算结果</h3>
                <p className="text-gray-600 mb-6">
                  请先上传数据并执行计算，然后返回此页面查看结果
                </p>
                <Link href="/upload" className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors">
                  前往上传页面
                </Link>
              </div>
            )
          )}

          {/* 加载状态 */}
          {isLoading && (
            <div className="bg-white rounded-xl shadow-lg p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">正在加载数据...</p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}