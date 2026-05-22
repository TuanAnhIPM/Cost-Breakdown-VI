import type { Project } from './types'
import { melodyLancasterSeed } from './seed'

const KEY = 'cost-breakdown-projects'

export function getProjects(): Project[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function saveProjects(projects: Project[]): void {
  localStorage.setItem(KEY, JSON.stringify(projects))
}

export function getProject(id: string): Project | undefined {
  return getProjects().find((p) => p.id === id)
}

export function updateProject(updated: Project): void {
  const projects = getProjects().map((p) => (p.id === updated.id ? updated : p))
  saveProjects(projects)
}

export function loadMelodySeed(): void {
  const existing = getProjects()
  const alreadyLoaded = existing.find((p) => p.id === melodyLancasterSeed.id)
  if (!alreadyLoaded) {
    saveProjects([melodyLancasterSeed, ...existing])
  }
}
