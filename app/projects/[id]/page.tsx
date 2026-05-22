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

  // Form state
  const [itemName, setItemName] = useState('')
  const [category, setCategory] = useState<Category>('Labor')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')

  const loadProject = useCallback(() => {
    const p = getProject(id)
    if (!p) { router.push('/'); return }
    setProject(p)
  }, [id, router])

  useEffect(() => { loadProject() }, [loadProject])

  function openAdd() {
    setEditItem(null)
    setItemName('')
    setCategory('Labor')
    setAmount('')
    setNote('')
    setShowForm(true)
  }

  function openEdit(item: CostItem) {
    setEditItem(item)
    setItemName(item.name)
    setCategory(item.category)
    setAmount(String(item.amount))
    setNote(item.note ?? '')
    setShowForm(true)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!project || !itemName.trim() || !amount) return

    const parsedAmount = parseFloat(amount)
    if (isNaN(parsedAmount) || parsedAmount < 0) return

    let items: CostItem[]
    if (editItem) {
      items = project.items.map((item) =>
        item.id === editItem.id
          ? { ...item, name: itemName.trim(), category, amount: parsedAmount, note: note.trim() || undefined }
          : item
      )
    } else {
      const newItem: CostItem = {
        id: crypto.randomUUID(),
        name: itemName.trim(),
        category,
        amount: parsedAmount,
        note: note.trim() || undefined,
      }
      items = [...project.items, newItem]
    }

    const updated = { ...project, items }
    setProject(updated)
    updateProject(updated)
    setShowForm(false)
  }

  function handleDelete(itemId: string) {
    if (!project) return
    const updated = { ...project, items: project.items.filter((i) => i.id !== itemId) }
    setProject(updated)
    updateProject(updated)
  }

  function handleDeleteProject() {
    if (!project) return
    if (!confirm(`Delete "${project.name}" and all cost items?`)) return
    const all = getProjects().filter((p) => p.id !== project.id)
    saveProjects(all)
    router.push('/')
  }

  if (!project) return null

  const total = project.items.reduce((sum, i) => sum + i.amount, 0)

  // Group by category for breakdown
  const breakdown = CATEGORIES.map((cat) => {
    const catItems = project.items.filter((i) => i.category === cat)
    const catTotal = catItems.reduce((sum, i) => sum + i.amount, 0)
    return { cat, total: catTotal, pct: total > 0 ? (catTotal / total) * 100 : 0 }
  }).filter((b) => b.total > 0)

  const budgetPct = project.budget ? Math.min((total / project.budget) * 100, 100) : null
  const overBudget = project.budget && total > project.budget

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-gray-600 transition-colors">Projects</Link>
        <span>/</span>
        <span className="text-gray-700 font-medium">{project.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
          {project.client && <p className="text-gray-500 text-sm mt-0.5">{project.client}</p>}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={openAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            + Add Item
          </button>
          <button
            onClick={handleDeleteProject}
            className="text-sm text-gray-400 hover:text-red-500 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors"
          >
            Delete Project
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Total Cost</p>
          <p className="text-2xl font-bold text-gray-900">${fmt(total)}</p>
        </div>
        {project.budget && (
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Budget</p>
            <p className="text-2xl font-bold text-gray-900">${fmt(project.budget)}</p>
            {overBudget ? (
              <p className="text-xs text-red-500 mt-1">Over by ${fmt(total - project.budget!)}</p>
            ) : (
              <p className="text-xs text-green-600 mt-1">${fmt(project.budget! - total)} remaining</p>
            )}
          </div>
        )}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Items</p>
          <p className="text-2xl font-bold text-gray-900">{project.items.length}</p>
        </div>
      </div>

      {project.items.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">💰</div>
          <p className="text-lg font-medium text-gray-600">No cost items yet</p>
          <p className="text-sm text-gray-400 mt-1">Add your first item to start the breakdown</p>
          <button
            onClick={openAdd}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors"
          >
            + Add Cost Item
          </button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Cost items list */}
          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Cost Items</h2>
            <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
              {project.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 px-4 py-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-gray-900">{item.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_BG[item.category]}`}>
                        {item.category}
                      </span>
                    </div>
                    {item.note && <p className="text-xs text-gray-400 mt-0.5 truncate">{item.note}</p>}
                  </div>
                  <span className="text-sm font-semibold text-gray-900 flex-shrink-0">${fmt(item.amount)}</span>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => openEdit(item)}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      title="Edit"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      title="Delete"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6M14 11v6" />
                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Breakdown chart */}
          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Breakdown</h2>
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              {/* Stacked bar */}
              <div className="flex h-5 rounded-full overflow-hidden mb-5 gap-0.5">
                {breakdown.map(({ cat, pct }) => (
                  <div
                    key={cat}
                    style={{ width: `${pct}%`, backgroundColor: CATEGORY_COLORS[cat] }}
                    title={`${cat}: ${pct.toFixed(1)}%`}
                  />
                ))}
              </div>

              {/* Budget bar */}
              {project.budget && (
                <div className="mb-5">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Budget usage</span>
                    <span>{budgetPct?.toFixed(1)}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${overBudget ? 'bg-red-500' : budgetPct! >= 80 ? 'bg-amber-500' : 'bg-green-500'}`}
                      style={{ width: `${budgetPct}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Legend */}
              <div className="space-y-3">
                {breakdown.map(({ cat, total: catTotal, pct }) => (
                  <div key={cat} className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-sm flex-shrink-0"
                      style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline">
                        <span className="text-sm text-gray-700">{cat}</span>
                        <span className="text-sm font-semibold text-gray-900">${fmt(catTotal)}</span>
                      </div>
                      <div className="h-1 bg-gray-100 rounded-full mt-1 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: CATEGORY_COLORS[cat] }}
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{pct.toFixed(1)}% of total</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-baseline">
                <span className="text-sm text-gray-500 font-medium">Total</span>
                <span className="text-lg font-bold text-gray-900">${fmt(total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-5">
              {editItem ? 'Edit Cost Item' : 'Add Cost Item'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  autoFocus
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="e.g. Concrete pouring"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount ($) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional description"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 border border-gray-300 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!itemName.trim() || !amount}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  {editItem ? 'Save Changes' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
