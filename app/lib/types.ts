export type Category = 'Labor' | 'Materials' | 'Equipment' | 'Overhead' | 'Other'

export const CATEGORIES: Category[] = ['Labor', 'Materials', 'Equipment', 'Overhead', 'Other']

export const CATEGORY_COLORS: Record<Category, string> = {
  Labor: '#3B82F6',
  Materials: '#10B981',
  Equipment: '#F59E0B',
  Overhead: '#8B5CF6',
  Other: '#6B7280',
}

export const CATEGORY_BG: Record<Category, string> = {
  Labor: 'bg-blue-100 text-blue-700',
  Materials: 'bg-green-100 text-green-700',
  Equipment: 'bg-amber-100 text-amber-700',
  Overhead: 'bg-purple-100 text-purple-700',
  Other: 'bg-gray-100 text-gray-700',
}

export type CostItem = {
  id: string
  name: string
  category: Category
  amount: number
  note?: string
}

export type Project = {
  id: string
  name: string
  client?: string
  budget?: number
  items: CostItem[]
  createdAt: string
}
