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

function DiffBadge({ cost, retail }: { cost: number; retail: number }) {
  const diff = retail - cost
  if (diff === 0) return <span className="text-xs text-gray-300">—</span>
  return (
    <span className={`text-xs font-medium ${diff > 0 ? 'text-red-500' : 'text-green-600'}`}>
      {diff > 0 ? '+' : ''}{fmt(diff)}
    </span>
  )
}

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [project, setProject] = useState<Project | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<CostItem | null>(null)
  const [activeTab, setActiveTab] = useState<'table' | 'breakdown'>('table')

  const [itemName, setItemName] = useState('')
  const [category, setCategory] = useState<Category>('Tickets & Entry')
  const [amount, setAmount] = useState('')
  const [retailPrice, setRetailPrice] = useState('')
  const [note, setNote] = useState('')

  const loadProject = useCallback(() => {
    const p = getProject(id)
    if (!p) { router.push('/'); return }
    setProject(p)
  }, [id, router])

  useEffect(() => { loadProject() }, [loadProject])

  function openAdd() {
    setEditItem(null); setItemName(''); setCategory('Tickets & Entry')
    setAmount(''); setRetailPrice(''); setNote('')
    setShowForm(true)
  }

  function openEdit(item: CostItem) {
    setEditItem(item); setItemName(item.name); setCategory(item.category)
    setAmount(String(item.amount)); setRetailPrice(item.retailPrice != null ? String(item.retailPrice) : '')
    setNote(item.note ?? '')
    setShowForm(true)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!project || !itemName.trim() || !amount) return
    const parsedAmount = parseFloat(amount)
    if (isNaN(parsedAmount) || parsedAmount < 0) return
    const parsedRetail = retailPrice ? parseFloat(retailPrice) : undefined

    let items: CostItem[]
    if (editItem) {
      items = project.items.map((i) =>
        i.id === editItem.id
          ? { ...i, name: itemName.trim(), category, amount: parsedAmount, retailPrice: parsedRetail, note: note.trim() || undefined }
          : i
      )
    } else {
      items = [...project.items, {
        id: crypto.randomUUID(), name: itemName.trim(), category,
        amount: parsedAmount, retailPrice: parsedRetail,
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
  const totalCost = project.items.reduce((s, i) => s + i.amount, 0)
  const totalRetail = project.items.reduce((s, i) => s + (i.retailPrice ?? i.amount), 0)
  const costPerPax = totalCost / pax
  const retailPerPax = totalRetail / pax
  const agencyPerPax = project.agencyPrice != null ? project.agencyPrice / pax : null
  const quotedPerPax = project.quotedPrice != null ? project.quotedPrice / pax : null

  const margin = project.quotedPrice != null ? project.quotedPrice - totalCost : null
  const marginPct = margin != null && project.quotedPrice! > 0 ? (margin / project.quotedPrice!) * 100 : null

  const breakdown = CATEGORIES.map((cat) => {
    const items = project.items.filter((i) => i.category === cat)
    const catCost = items.reduce((s, i) => s + i.amount, 0)
    const catRetail = items.reduce((s, i) => s + (i.retailPrice ?? i.amount), 0)
    return {
      cat,
      cost: catCost, retail: catRetail,
      costPerPax: catCost / pax, retailPerPax: catRetail / pax,
      pct: totalCost > 0 ? (catCost / totalCost) * 100 : 0,
    }
  }).filter((b) => b.cost > 0 || b.retail > 0)

  const hasRetail = project.items.some((i) => i.retailPrice != null)

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-gray-600 transition-colors">Projects</Link>
        <span>/</span>
        <span className="text-gray-700 font-medium truncate max-w-xs">{project.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
          {project.client && <p className="text-gray-500 text-sm mt-0.5">{project.client} — {pax} pax</p>}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            + Thêm Item
          </button>
          <button onClick={handleDeleteProject} className="text-sm text-gray-400 hover:text-red-500 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors">
            Xoá
          </button>
        </div>
      </div>

      {/* ── 3-WAY COMPARISON SUMMARY ───────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">So sánh 3 chiều — toàn chuyến / mỗi người</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

          {/* KV Real Cost */}
          <div className="rounded-xl border-2 border-blue-200 bg-blue-50 p-4">
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-1">KV Cost thực</p>
            <p className="text-xs text-blue-400 mb-2">Giá KV phải trả</p>
            <p className="text-2xl font-bold text-blue-700">${fmt(totalCost)}</p>
            <p className="text-sm font-semibold text-blue-500 mt-1">${fmt(costPerPax)}<span className="text-xs font-normal">/pax</span></p>
          </div>

          {/* Self-book Retail */}
          {hasRetail && (
            <div className="rounded-xl border-2 border-orange-200 bg-orange-50 p-4">
              <p className="text-xs font-semibold text-orange-600 uppercase tracking-wide mb-1">Khách tự book</p>
              <p className="text-xs text-orange-400 mb-2">Klook / walk-up / taxi app</p>
              <p className="text-2xl font-bold text-orange-700">${fmt(totalRetail)}</p>
              <p className="text-sm font-semibold text-orange-500 mt-1">${fmt(retailPerPax)}<span className="text-xs font-normal">/pax</span></p>
              <p className="text-xs text-orange-400 mt-1">
                {totalRetail > totalCost ? `+$${fmt(totalRetail - totalCost)} đắt hơn KV` : `Rẻ hơn KV $${fmt(totalCost - totalRetail)}`}
              </p>
            </div>
          )}

          {/* Agency NET */}
          {project.agencyPrice != null && (
            <div className="rounded-xl border-2 border-emerald-200 bg-emerald-50 p-4">
              <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wide mb-1">Agency NET</p>
              <p className="text-xs text-emerald-400 mb-2">Toàn gói 5 ngày (incl. meals)</p>
              <p className="text-2xl font-bold text-emerald-700">${fmt(project.agencyPrice)}</p>
              <p className="text-sm font-semibold text-emerald-500 mt-1">${fmt(agencyPerPax!)}<span className="text-xs font-normal">/pax</span></p>
              <p className="text-xs text-emerald-400 mt-1">
                Tiết kiệm ${fmt(totalCost - project.agencyPrice)} so với cost KV
              </p>
            </div>
          )}

          {/* KV Quoted */}
          {project.quotedPrice != null && (
            <div className={`rounded-xl border-2 p-4 ${margin! >= 0 ? 'border-violet-200 bg-violet-50' : 'border-red-200 bg-red-50'}`}>
              <p className={`text-xs font-semibold uppercase tracking-wide mb-1 ${margin! >= 0 ? 'text-violet-600' : 'text-red-600'}`}>KV Báo Khách</p>
              <p className={`text-xs mb-2 ${margin! >= 0 ? 'text-violet-400' : 'text-red-400'}`}>Activities only (no meals)</p>
              <p className={`text-2xl font-bold ${margin! >= 0 ? 'text-violet-700' : 'text-red-700'}`}>${fmt(project.quotedPrice)}</p>
              <p className={`text-sm font-semibold mt-1 ${margin! >= 0 ? 'text-violet-500' : 'text-red-500'}`}>
                ${fmt(quotedPerPax!)}<span className="text-xs font-normal">/pax</span>
              </p>
              {marginPct != null && (
                <p className={`text-xs mt-1 font-medium ${margin! >= 0 ? 'text-violet-500' : 'text-red-500'}`}>
                  Margin: {margin! >= 0 ? '+' : ''}{marginPct.toFixed(1)}%
                </p>
              )}
            </div>
          )}
        </div>

        {/* Insight bar */}
        {hasRetail && project.agencyPrice != null && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="text-xs font-semibold text-amber-700 mb-1">💡 Insight chính</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-amber-800">
              <div>• Khách tự book lẻ tốn <strong>${fmt(retailPerPax)}/pax</strong> — đắt hơn Agency ${fmt(retailPerPax - agencyPerPax!)} /pax</div>
              <div>• Agency tiết kiệm cho KV <strong>${fmt(totalCost - project.agencyPrice)}</strong> so với cost thực tế KV tự tổ chức</div>
              <div>• KV báo khách <strong>${fmt(quotedPerPax!)}/pax</strong> trong khi khách tự book tốn ${fmt(retailPerPax)}/pax → KV {quotedPerPax! < retailPerPax ? 'cạnh tranh' : 'đắt hơn'} ${fmt(Math.abs(quotedPerPax! - retailPerPax))}/pax</div>
            </div>
          </div>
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

          {/* ── MAIN TABLE ────────────────────────────────────────────── */}
          <div className="lg:col-span-3">
            {/* Tab switcher */}
            <div className="flex gap-1 mb-3 bg-gray-100 rounded-lg p-1 w-fit">
              <button
                onClick={() => setActiveTab('table')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${activeTab === 'table' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Chi tiết từng item
              </button>
              <button
                onClick={() => setActiveTab('breakdown')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${activeTab === 'breakdown' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Theo hạng mục
              </button>
            </div>

            {activeTab === 'table' && (
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                {/* Column header */}
                <div className="grid grid-cols-12 gap-1 px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                  <div className="col-span-4 text-xs text-gray-400 font-semibold">Hạng mục</div>
                  <div className="col-span-2 text-right text-xs font-semibold text-blue-500">KV Cost</div>
                  <div className="col-span-2 text-right text-xs font-semibold text-blue-400">/pax</div>
                  {hasRetail && <>
                    <div className="col-span-2 text-right text-xs font-semibold text-orange-500">Tự book</div>
                    <div className="col-span-2 text-right text-xs font-semibold text-orange-400">/pax</div>
                  </>}
                  {!hasRetail && <div className="col-span-4" />}
                </div>

                {project.items.map((item) => {
                  const retail = item.retailPrice ?? item.amount
                  const diff = retail - item.amount
                  return (
                    <div key={item.id} className="grid grid-cols-12 gap-1 items-start px-4 py-3 border-b border-gray-50 hover:bg-gray-50/60 transition-colors group">
                      <div className="col-span-4 min-w-0 pr-2">
                        <p className="text-sm font-medium text-gray-900 leading-tight">{item.name}</p>
                        <span className={`inline-block text-xs px-1.5 py-0.5 rounded-md font-medium mt-1 ${CATEGORY_BG[item.category]}`}>
                          {item.category}
                        </span>
                        {item.note && <p className="text-xs text-gray-400 mt-1 leading-snug">{item.note}</p>}
                      </div>
                      <div className="col-span-2 text-right pt-0.5">
                        <span className="text-sm font-bold text-gray-900">${fmt(item.amount)}</span>
                      </div>
                      <div className="col-span-2 text-right pt-0.5">
                        <span className="text-sm font-semibold text-blue-500">${fmt(item.amount / pax)}</span>
                      </div>
                      {hasRetail && <>
                        <div className="col-span-2 text-right pt-0.5">
                          <span className={`text-sm font-bold ${diff > 0 ? 'text-orange-600' : diff < 0 ? 'text-green-600' : 'text-gray-400'}`}>
                            ${fmt(retail)}
                          </span>
                          {diff !== 0 && (
                            <DiffBadge cost={item.amount} retail={retail} />
                          )}
                        </div>
                        <div className="col-span-2 text-right pt-0.5">
                          <span className={`text-sm font-semibold ${diff > 0 ? 'text-orange-500' : diff < 0 ? 'text-green-500' : 'text-gray-400'}`}>
                            ${fmt(retail / pax)}
                          </span>
                          <div className="flex justify-end gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => openEdit(item)} className="p-1 text-gray-300 hover:text-blue-600 rounded transition-colors">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            </button>
                            <button onClick={() => handleDelete(item.id)} className="p-1 text-gray-300 hover:text-red-500 rounded transition-colors">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </>}
                      {!hasRetail && (
                        <div className="col-span-4 flex justify-end items-start pt-0.5 gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEdit(item)} className="p-1.5 text-gray-300 hover:text-blue-600 rounded transition-colors">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="p-1.5 text-gray-300 hover:text-red-500 rounded transition-colors">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}

                {/* Total row */}
                <div className="grid grid-cols-12 gap-1 px-4 py-3 bg-gray-50 border-t-2 border-gray-200">
                  <div className="col-span-4 text-sm font-bold text-gray-800">TỔNG</div>
                  <div className="col-span-2 text-right text-sm font-bold text-gray-900">${fmt(totalCost)}</div>
                  <div className="col-span-2 text-right text-sm font-bold text-blue-600">${fmt(costPerPax)}</div>
                  {hasRetail && <>
                    <div className="col-span-2 text-right text-sm font-bold text-orange-600">${fmt(totalRetail)}</div>
                    <div className="col-span-2 text-right text-sm font-bold text-orange-500">${fmt(retailPerPax)}</div>
                  </>}
                </div>
              </div>
            )}

            {activeTab === 'breakdown' && (
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="grid grid-cols-12 gap-1 px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                  <div className="col-span-4 text-xs text-gray-400 font-semibold">Hạng mục</div>
                  <div className="col-span-2 text-right text-xs font-semibold text-blue-500">KV Cost</div>
                  <div className="col-span-2 text-right text-xs font-semibold text-blue-400">/pax</div>
                  {hasRetail && <>
                    <div className="col-span-2 text-right text-xs font-semibold text-orange-500">Tự book</div>
                    <div className="col-span-2 text-right text-xs font-semibold text-orange-400">/pax</div>
                  </>}
                  {!hasRetail && <div className="col-span-4" />}
                </div>
                {breakdown.map(({ cat, cost, retail, costPerPax: cp, retailPerPax: rp, pct }) => (
                  <div key={cat} className="grid grid-cols-12 gap-1 items-center px-4 py-3 border-b border-gray-50">
                    <div className="col-span-4 flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: CATEGORY_COLORS[cat] }} />
                      <div>
                        <p className="text-sm font-medium text-gray-800">{cat}</p>
                        <p className="text-xs text-gray-400">{pct.toFixed(1)}% tổng cost</p>
                      </div>
                    </div>
                    <div className="col-span-2 text-right text-sm font-bold text-gray-900">${fmt(cost)}</div>
                    <div className="col-span-2 text-right text-sm font-semibold text-blue-500">${fmt(cp)}</div>
                    {hasRetail && <>
                      <div className="col-span-2 text-right text-sm font-bold text-orange-600">${fmt(retail)}</div>
                      <div className="col-span-2 text-right text-sm font-semibold text-orange-500">${fmt(rp)}</div>
                    </>}
                  </div>
                ))}
                <div className="grid grid-cols-12 gap-1 px-4 py-3 bg-gray-50 border-t-2 border-gray-200">
                  <div className="col-span-4 text-sm font-bold text-gray-800">TỔNG</div>
                  <div className="col-span-2 text-right text-sm font-bold text-gray-900">${fmt(totalCost)}</div>
                  <div className="col-span-2 text-right text-sm font-bold text-blue-600">${fmt(costPerPax)}</div>
                  {hasRetail && <>
                    <div className="col-span-2 text-right text-sm font-bold text-orange-600">${fmt(totalRetail)}</div>
                    <div className="col-span-2 text-right text-sm font-bold text-orange-500">${fmt(retailPerPax)}</div>
                  </>}
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT PANEL ───────────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-4">

            {/* Stacked bar */}
            <div>
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Cơ cấu cost KV</h2>
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex h-4 rounded-full overflow-hidden mb-4 gap-px">
                  {breakdown.map(({ cat, pct }) => (
                    <div key={cat} style={{ width: `${pct}%`, backgroundColor: CATEGORY_COLORS[cat] }} title={`${cat}: ${pct.toFixed(1)}%`} />
                  ))}
                </div>
                <div className="space-y-2.5">
                  {breakdown.map(({ cat, cost, costPerPax: cp, pct }) => (
                    <div key={cat} className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-sm flex-shrink-0" style={{ backgroundColor: CATEGORY_COLORS[cat] }} />
                      <span className="text-xs text-gray-600 flex-1">{cat}</span>
                      <span className="text-xs font-semibold text-gray-900">${fmt(cost)}</span>
                      <span className="text-xs text-blue-500">${fmt(cp)}/pax</span>
                      <span className="text-xs text-gray-400 w-10 text-right">{pct.toFixed(0)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Per-pax price ladder */}
            <div>
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Thang giá per pax</h2>
              <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
                {project.agencyPrice != null && (
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-gray-600">Agency NET/pax</span>
                        <span className="text-base font-bold text-emerald-600">${fmt(agencyPerPax!)}</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full mt-1">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min((agencyPerPax! / retailPerPax) * 100, 100)}%` }} />
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-blue-500 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-gray-600">KV Cost/pax</span>
                      <span className="text-base font-bold text-blue-600">${fmt(costPerPax)}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full mt-1">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: `${hasRetail ? Math.min((costPerPax / retailPerPax) * 100, 100) : 100}%` }} />
                    </div>
                  </div>
                </div>
                {project.quotedPrice != null && (
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-violet-500 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-gray-600">KV báo khách/pax</span>
                        <span className="text-base font-bold text-violet-600">${fmt(quotedPerPax!)}</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full mt-1">
                        <div className={`h-full rounded-full ${quotedPerPax! > retailPerPax ? 'bg-red-400' : 'bg-violet-500'}`}
                          style={{ width: `${hasRetail ? Math.min((quotedPerPax! / retailPerPax) * 100, 100) : 100}%` }} />
                      </div>
                    </div>
                  </div>
                )}
                {hasRetail && (
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-orange-500 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-gray-600">Khách tự book/pax</span>
                        <span className="text-base font-bold text-orange-600">${fmt(retailPerPax)}</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full mt-1">
                        <div className="h-full bg-orange-500 rounded-full w-full" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ── Add/Edit modal ─────────────────────────────────────────────── */}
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
                  placeholder="VD: Vé Bà Nà Hills × 4"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Loại</label>
                <select value={category} onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    KV Cost ($) <span className="text-red-500">*</span>
                  </label>
                  <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00" min="0" step="0.01"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                  {amount && !isNaN(parseFloat(amount)) && (
                    <p className="text-xs text-blue-500 mt-1">${fmt(parseFloat(amount) / pax)}/pax</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Giá tự book ($)</label>
                  <input type="number" value={retailPrice} onChange={(e) => setRetailPrice(e.target.value)}
                    placeholder="Klook / walk-up" min="0" step="0.01"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                  {retailPrice && !isNaN(parseFloat(retailPrice)) && (
                    <p className="text-xs text-orange-500 mt-1">${fmt(parseFloat(retailPrice) / pax)}/pax</p>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú / Nguồn</label>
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
