'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getProjects, saveProjects } from '@/app/lib/storage'
import type { Project } from '@/app/lib/types'

function fmt(n: number) {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function HomePage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [client, setClient] = useState('')
  const [budget, setBudget] = useState('')

  useEffect(() => {
    setProjects(getProjects())
  }, [])

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const project: Project = {
      id: crypto.randomUUID(),
      name: name.trim(),
      client: client.trim() || undefined,
      budget: budget ? parseFloat(budget) : undefined,
      items: [],
      createdAt: new Date().toISOString(),
    }
    const updated = [...projects, project]
    setProjects(updated)
    saveProjects(updated)
    setName('')
    setClient('')
    setBudget('')
    setShowForm(false)
  }

  function handleDelete(id: string) {
    if (!confirm('Delete this project and all its cost items?')) return
    const updated = projects.filter((p) => p.id !== id)
    setProjects(updated)
    saveProjects(updated)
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

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-5">New Project</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project Name <span className="text-red-500">*</span>
                </label>
                <input
                  autoFocus
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Office Renovation"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Client</label>
                <input
                  type="text"
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  placeholder="e.g. Acme Corp"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Budget ($)</label>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setName('')
                    setClient('')
                    setBudget('')
                  }}
                  className="flex-1 border border-gray-300 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!name.trim()}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="text-center py-24">
          <div className="text-5xl mb-4">📋</div>
          <p className="text-lg font-medium text-gray-600">No projects yet</p>
          <p className="text-sm text-gray-400 mt-1">Create your first project to start tracking costs</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const total = totalCost(project)
            const pct = project.budget ? Math.min((total / project.budget) * 100, 100) : null
            const overBudget = project.budget && total > project.budget
            return (
              <div
                key={project.id}
                className="bg-white rounded-xl border border-gray-200 p-5 hover:border-blue-300 hover:shadow-sm transition-all"
              >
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
                    title="Delete project"
                  >
                    ×
                  </button>
                </div>
                {project.client && (
                  <p className="text-xs text-gray-400 mb-3">{project.client}</p>
                )}
                <p className="text-2xl font-bold text-gray-900 mt-2">${fmt(total)}</p>
                {project.budget && (
                  <div className="mt-2">
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${overBudget ? 'bg-red-500' : pct! >= 80 ? 'bg-amber-500' : 'bg-green-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      {overBudget ? (
                        <span className="text-red-500">Over budget by ${fmt(total - project.budget!)}</span>
                      ) : (
                        `$${fmt(total)} of $${fmt(project.budget)} budget`
                      )}
                    </p>
                  </div>
                )}
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                  <span className="text-xs text-gray-400">
                    {project.items.length} item{project.items.length !== 1 ? 's' : ''}
                  </span>
                  <Link
                    href={`/projects/${project.id}`}
                    className="text-xs text-blue-600 font-medium hover:underline"
                  >
                    View breakdown →
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
