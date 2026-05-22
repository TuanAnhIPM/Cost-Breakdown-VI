'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { getProject, updateProject, getProjects, saveProjects } from '@/app/lib/storage'
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_BG } from '@/app/lib/types'
import type { Project, CostItem, Category } from '@/app/lib/types'

function fmt(n: number) {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [project, setProject] = useState<Project | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<CostItem | null>(null)

  const [itemName, setItemName] = useState('')
  const [category, setCategory] = useState<Category>('Tickets & Entry')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')

  const loadProject = useCallback(() => {
    const p = getProject(id)
    if (!p) { router.push('/'); return }
    setProject(p)
  }, [id, router])

  useEffect(() => { loadProject() }, [loadProject])

  function openAdd() {
    setEditItem(null); setItemName(''); setCategory('Tickets & Entry'); setAmount(''); setNote('')
    setShowForm(true)
  }

  function openEdit(item: CostItem) {
    setEditItem(item); setItemName(item.name); setCategory(item.category)
    setAmount(String(item.amount)); setNote(item.note ?? '')
    setShowForm(true)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!project || !itemName.trim() || !amount) return
    const parsedAmount = parseFloat(amount)
    if (isNaN(parsedAmount) || parsedAmount < 0) return

    let items: CostItem[]
    if (editItem) {
      items = project.items.map((i) =>
        i.id === editItem.id
          ? { ...i, name: itemName.trim(), category, amount: parsedAmount, note: note.trim() || undefined }
          : i
      )
    } else {
      items = [...project.items, {
        id: crypto.randomUUID(), name: itemName.trim(), category, amount: parsedAmount,
        note: note.trim() || undefined,
      }]
    }

    const updated = { ...project, items }
    setProject(updated); updateProject(updated); setShowForm(false)
  }

  function handleDelete(itemId: string) {
    if (!project) return
    const updated = { ...project, items: project.items.filter((i) => i.id !== itemId) }
    setProject(updated); updateProject(updated)
  }

  function handleDeleteProject() {
    if (!project || !confirm(`Xoá "${project.name}"?`)) return
    saveProjects(getProjects().filter((p) => p.id !== project.id))
    router.push('/')
  }

  if (!project) return null

  const pax = project.pax || 1
  const total = project.items.reduce((sum, i) => sum + i.amount, 0)
  const perPax = total / pax
  const margin = project.quotedPrice !== undefined ? project.quotedPrice - total : null
  const marginPct = project.quotedPrice && project.quotedPrice > 0
    ? ((margin! / project.quotedPrice) * 100) : null

  const breakdown = CATEGORIES.map((cat) => {
    const catItems = project.items.filter((i) => i.category === cat)
    const catTotal = catItems.reduce((sum, i) => sum + i.amount, 0)
    return { cat, total: catTotal, perPax: catTotal / pax, pct: total > 0 ? (catTotal / total) * 100 : 0 }
  }).filter((b) => b.total > 0)

  const quotedPct = project.quotedPrice ? Math.min((total / project.quotedPrice) * 100, 100) : null
  const overCost = project.quotedPrice !== undefined && total > project.quotedPrice

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-gray-600 transition-colors">Projects</Link>
        <span>/</span>
        <span className="text-gray-700 font-medium truncate max-w-xs">{project.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
          {project.client && <p className="text-gray-500 text-sm mt-0.5">{project.client} — {pax} pax</p>}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            + Add Item
          </button>
          <button onClick={handleDeleteProject} className="text-sm text-gray-400 hover:text-red-500 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors">
            Xoá
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Tổng Cost</p>
          <p className="text-xl font-bold text-gray-900">${fmt(total)}</p>
        </div>
        <div className="bg-white rounded-xl border border-blue-100 border-2 p-4">
          <p className="text-xs text-blue-500 font-medium uppercase tracking-wide mb-1">Cost / Người</p>
          <p className="text-xl font-bold text-blue-600">${fmt(perPax)}</p>
          <p className="text-xs text-gray-400 mt-0.5">{pax} pax</p>
        </div>
        {project.quotedPrice !== undefined && (
          <>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Báo Khách</p>
              <p className="text-xl font-bold text-gray-900">${fmt(project.quotedPrice)}</p>
              <p className="text-xs text-gray-400 mt-0.5">${fmt(project.quotedPrice / pax)}/pax</p>
            </div>
            <div className={`bg-white rounded-xl border p-4 ${margin! >= 0 ? 'border-green-200' : 'border-red-200'}`}>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Margin</p>
              <p className={`text-xl font-bold ${margin! >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                {margin! >= 0 ? '+' : ''}${fmt(margin!)}
              </p>
              {marginPct !== null && (
                <p className={`text-xs mt-0.5 font-medium ${margin! >= 0 ? 'text-green-500' : 'text-red-400'}`}>
                  {marginPct.toFixed(1)}%
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {project.items.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">💰</div>
          <p className="text-lg font-medium text-gray-600">Chưa có cost items</p>
          <button onClick={openAdd} className="mt-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors">
            + Thêm Cost Item
          </button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Items list */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Chi tiết từng hạng mục</h2>
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {/* Header */}
              <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-gray-50 border-b border-gray-100 text-xs text-gray-400 font-medium">
                <div className="col-span-5">Hạng mục</div>
                <div className="col-span-3 text-right">Tổng (USD)</div>
                <div className="col-span-2 text-right text-blue-500">/pax</div>
                <div className="col-span-2" />
              </div>

              {project.items.map((item) => (
                <div key={item.id} className="grid grid-cols-12 gap-2 items-center px-4 py-3 border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <div className="col-span-5 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-medium text-gray-900 leading-tight">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${CATEGORY_BG[item.category]}`}>
                        {item.category}
                      </span>
                    </div>
                    {item.note && <p className="text-xs text-gray-400 mt-1 leading-snug">{item.note}</p>}
                  </div>
                  <div className="col-span-3 text-right">
                    <span className="text-sm font-semibold text-gray-900">${fmt(item.amount)}</span>
                  </div>
                  <div className="col-span-2 text-right">
                    <span className="text-sm font-medium text-blue-600">${fmt(item.amount / pax)}</span>
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-1">
                    <button onClick={() => openEdit(item)} className="p-1.5 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors" title="Sửa">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors" title="Xoá">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}

              {/* Total row */}
              <div className="grid grid-cols-12 gap-2 px-4 py-3 bg-gray-50 border-t border-gray-200">
                <div className="col-span-5 text-sm font-bold text-gray-700">TỔNG COST</div>
                <div className="col-span-3 text-right text-sm font-bold text-gray-900">${fmt(total)}</div>
                <div className="col-span-2 text-right text-sm font-bold text-blue-600">${fmt(perPax)}</div>
                <div className="col-span-2" />
              </div>
            </div>
          </div>

          {/* Breakdown panel */}
          <div className="lg:col-span-2 space-y-4">
            {/* Category breakdown */}
            <div>
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Phân tích theo hạng mục</h2>
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                {/* Stacked bar */}
                <div className="flex h-4 rounded-full overflow-hidden mb-5 gap-px">
                  {breakdown.map(({ cat, pct }) => (
                    <div key={cat} style={{ width: `${pct}%`, backgroundColor: CATEGORY_COLORS[cat] }} title={`${cat}: ${pct.toFixed(1)}%`} />
                  ))}
                </div>

                <div className="space-y-4">
                  {breakdown.map(({ cat, total: catTotal, perPax: catPerPax, pct }) => (
                    <div key={cat}>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: CATEGORY_COLORS[cat] }} />
                        <span className="text-sm text-gray-700 flex-1">{cat}</span>
                        <div className="text-right">
                          <span className="text-sm font-semibold text-gray-900">${fmt(catTotal)}</span>
                          <span className="text-xs text-blue-600 ml-2">${fmt(catPerPax)}/pax</span>
                        </div>
                      </div>
                      <div className="h-1 bg-gray-100 rounded-full overflow-hidden ml-4">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: CATEGORY_COLORS[cat] }} />
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5 ml-4">{pct.toFixed(1)}% tổng cost</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                  <span className="text-sm text-gray-500 font-medium">Tổng</span>
                  <div className="text-right">
                    <span className="text-base font-bold text-gray-900">${fmt(total)}</span>
                    <span className="text-sm text-blue-600 ml-2">${fmt(perPax)}/pax</span>
                  </div>
                </div>
              </div>
            </div>

            {/* vs Quoted price */}
            {project.quotedPrice !== undefined && (
              <div>
                <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">So sánh vs Giá báo khách</h2>
                <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Tổng cost thực tế</span>
                    <span className="font-semibold text-gray-900">${fmt(total)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Giá báo khách</span>
                    <span className="font-semibold text-gray-900">${fmt(project.quotedPrice)}</span>
                  </div>
                  <div className="h-px bg-gray-100" />
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Margin (lợi nhuận)</span>
                    <span className={`font-bold ${margin! >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                      {margin! >= 0 ? '+' : ''}${fmt(margin!)} ({marginPct?.toFixed(1)}%)
                    </span>
                  </div>

                  {/* Budget bar */}
                  <div>
                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                      <span>Cost / Quoted</span>
                      <span>{quotedPct?.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${overCost ? 'bg-red-500' : quotedPct! >= 85 ? 'bg-amber-500' : 'bg-green-500'}`}
                        style={{ width: `${quotedPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="h-px bg-gray-100" />
                  <p className="text-xs text-gray-400">Per pax: cost ${fmt(perPax)} | báo ${fmt(project.quotedPrice / pax)}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add/Edit modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-5">
              {editItem ? 'Sửa Cost Item' : 'Thêm Cost Item'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên <span className="text-red-500">*</span></label>
                <input autoFocus type="text" value={itemName} onChange={(e) => setItemName(e.target.value)}
                  placeholder="VD: Vé Bà Nà Hills x4"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Loại</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tổng cost ($) <span className="text-red-500">*</span>
                  </label>
                  <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00" min="0" step="0.01"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                </div>
              </div>
              {amount && !isNaN(parseFloat(amount)) && (
                <p className="text-xs text-blue-600 -mt-2">
                  = ${fmt(parseFloat(amount) / pax)}/người ({pax} pax)
                </p>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú / Nguồn giá</label>
                <input type="text" value={note} onChange={(e) => setNote(e.target.value)}
                  placeholder="VD: 1,000,000 VND/người × 4 — banahills.sunworld.vn"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border border-gray-300 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
                  Huỷ
                </button>
                <button type="submit" disabled={!itemName.trim() || !amount}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
                  {editItem ? 'Lưu' : 'Thêm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
