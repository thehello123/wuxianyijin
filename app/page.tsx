import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            五险一金计算器
          </h1>
          <p className="text-xl text-gray-600">
            企业员工社保公积金费用自动化计算工具
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
          {/* 数据上传卡片 */}
          <Link href="/upload" className="group">
            <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-8 cursor-pointer transform hover:-translate-y-1">
              <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-6 mx-auto">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-3 text-center">
                数据上传
              </h2>
              <p className="text-gray-600 text-center leading-relaxed">
                上传城市社保标准数据和员工工资数据，为社保费用计算做准备。支持Excel文件格式。
              </p>
            </div>
          </Link>

          {/* 结果查询卡片 */}
          <Link href="/results" className="group">
            <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-8 cursor-pointer transform hover:-translate-y-1">
              <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6 mx-auto">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v1a3 3 0 003 3h0a3 3 0 003-3v-1m3-10V4a3 3 0 00-3-3H9a3 3 0 00-3 3v3m0 0V14a3 3 0 003 3h6a3 3 0 003-3V7M9 7h6" />
                </svg>
              </div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-3 text-center">
                结果查询
              </h2>
              <p className="text-gray-600 text-center leading-relaxed">
                查看已计算完成的社保费用结果，包括员工平均工资、缴费基数和公司应缴金额。
              </p>
            </div>
          </Link>
        </div>

        <div className="text-center mt-16">
          <p className="text-gray-500 text-sm">
            使用说明：请先上传数据，然后执行计算，最后查看结果
          </p>
        </div>
      </div>
    </main>
  )
}