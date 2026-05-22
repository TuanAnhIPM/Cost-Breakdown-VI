'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getProjects, saveProjects, loadMelodySeed } from '@/app/lib/storage'
import type { Project } from '@/app/lib/types'

function fmt(n: number) {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function HomePage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [client, setClient] = useState('')
  const [pax, setPax] = useState('1')
  const [quotedPrice, setQuotedPrice] = useState('')

  useEffect(() => {
    const all = getProjects()
    const melody = all.find((p) => p.id === 'melody-lancaster-danang-hue-dec2024')
    if (melody) {
      const carItem = melody.items.find((i) => i.id === 'tr-2')
      const hasNoRetail = !melody.items.some((i) => i.retailPrice != null)
      const isStale = hasNoRetail || (carItem?.amount ?? 0) >= 400
      if (isStale) loadMelodySeed()
    }
    setProjects(getProjects())
  }, [])

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const project: Project = {
      id: crypto.randomUUID(),
      name: name.trim(),
      client: client.trim() || undefined,
      pax: parseInt(pax) || 1,
      quotedPrice: quotedPrice ? parseFloat(quotedPrice) : undefined,
      items: [],
      createdAt: new Date().toISOString(),
    }
    const updated = [project, ...projects]
    setProjects(updated)
    saveProjects(updated)
    setName('')
    setClient('')
    setPax('1')
    setQuotedPrice('')
    setShowForm(false)
  }

  function handleDelete(id: string) {
    if (!confirm('Xoá project này và toàn bộ cost items?')) return
    const updated = projects.filter((p) => p.id !== id)
    setProjects(updated)
    saveProjects(updated)
  }

  function handleLoadSeed() {
    loadMelodySeed()
    setProjects(getProjects())
  }

  function totalCost(p: Project) {
    return p.items.reduce((sum, item) => sum + item.amount, 0)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {projects.length} project{projects.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + New Project
        </button>
      </div>

      {/* Create modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-5">New Project</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên Project <span className="text-red-500">*</span>
                </label>
                <input
                  autoFocus
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="VD: Melody Lancaster — Đà Nẵng"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Khách hàng</label>
                <input
                  type="text"
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  placeholder="VD: Melody Lancaster"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Số người (pax)</label>
                  <input
                    type="number"
                    value={pax}
                    onChange={(e) => setPax(e.target.value)}
                    min="1"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Giá báo khách ($)</label>
                  <input
                    type="number"
                    value={quotedPrice}
                    onChange={(e) => setQuotedPrice(e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setName(''); setClient(''); setPax('1'); setQuotedPrice('') }}
                  className="flex-1 border border-gray-300 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Huỷ
                </button>
                <button
                  type="submit"
                  disabled={!name.trim()}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  Tạo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📋</div>
          <p className="text-lg font-medium text-gray-600">Chưa có project nào</p>
          <p className="text-sm text-gray-400 mt-1 mb-6">Tạo project mới hoặc load dữ liệu mẫu</p>
          <button
            onClick={handleLoadSeed}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            📂 Load dữ liệu Melody Lancaster (Đà Nẵng → Huế)
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const total = totalCost(project)
              const perPax = project.pax > 0 ? total / project.pax : total
              const margin = project.quotedPrice ? project.quotedPrice - total : null
              const marginPct = project.quotedPrice && project.quotedPrice > 0
                ? ((margin! / project.quotedPrice) * 100)
                : null
              const overCost = project.quotedPrice !== undefined && total > project.quotedPrice
              const quotedPct = project.quotedPrice ? Math.min((total / project.quotedPrice) * 100, 100) : null

              return (
                <div key={project.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:border-blue-300 hover:shadow-sm transition-all">
                  <div className="flex items-start justify-between mb-1">
                    <Link
                      href={`/projects/${project.id}`}
                      className="font-semibold text-gray-900 hover:text-blue-600 transition-colors leading-tight"
                    >
                      {project.name}
                    </Link>
                    <button
                      onClick={() => handleDelete(project.id)}
                      className="text-gray-300 hover:text-red-400 ml-2 text-xl leading-none transition-colors flex-shrink-0"
                      title="Xoá project"
                    >
                      ×
                    </button>
                  </div>
                  {project.client && (
                    <p className="text-xs text-gray-400 mb-2">{project.client}</p>
                  )}

                  <div className="flex items-end justify-between mt-3">
                    <div>
                      <p className="text-xs text-gray-400">Tổng cost</p>
                      <p className="text-2xl font-bold text-gray-900">${fmt(total)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">{project.pax} pax — mỗi người</p>
                      <p className="text-lg font-semibold text-blue-600">${fmt(perPax)}</p>
                    </div>
                  </div>

                  {project.quotedPrice !== undefined && (
                    <div className="mt-3">
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${overCost ? 'bg-red-500' : quotedPct! >= 80 ? 'bg-amber-500' : 'bg-green-500'}`}
                          style={{ width: `${quotedPct}%` }}
                        />
                      </div>
                      <div className="flex justify-between mt-1">
                        <p className="text-xs text-gray-400">Báo khách: ${fmt(project.quotedPrice)}</p>
                        {marginPct !== null && (
                          <p className={`text-xs font-medium ${margin! >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                            Margin {margin! >= 0 ? '+' : ''}{marginPct.toFixed(1)}%
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                    <span className="text-xs text-gray-400">
                      {project.items.length} items
                    </span>
                    <Link href={`/projects/${project.id}`} className="text-xs text-blue-600 font-medium hover:underline">
                      Xem chi tiết →
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={handleLoadSeed}
              className="text-xs text-gray-400 hover:text-emerald-600 transition-colors"
            >
              + Load dữ liệu mẫu Melody Lancaster
            </button>
          </div>
        </>
      )}
    </div>
  )
}
