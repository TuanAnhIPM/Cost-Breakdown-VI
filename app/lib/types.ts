export type Category = 'Transportation' | 'Tickets & Entry' | 'Guide' | 'Meals' | 'Other'

export const CATEGORIES: Category[] = ['Transportation', 'Tickets & Entry', 'Guide', 'Meals', 'Other']

export const CATEGORY_COLORS: Record<Category, string> = {
  Transportation: '#3B82F6',
  'Tickets & Entry': '#10B981',
  Guide: '#F59E0B',
  Meals: '#F97316',
  Other: '#6B7280',
}

export const CATEGORY_BG: Record<Category, string> = {
  Transportation: 'bg-blue-100 text-blue-700',
  'Tickets & Entry': 'bg-green-100 text-green-700',
  Guide: 'bg-amber-100 text-amber-700',
  Meals: 'bg-orange-100 text-orange-700',
  Other: 'bg-gray-100 text-gray-700',
}

export type CostItem = {
  id: string
  name: string
  category: Category
  amount: number        // Giá cost thực (KV trả)
  retailPrice?: number  // Giá nếu khách tự book lẻ (Klook / walk-up)
  note?: string
}

export type Project = {
  id: string
  name: string
  client?: string
  pax: number
  quotedPrice?: number  // Giá KV báo cho khách
  agencyPrice?: number  // Giá agency báo NET (toàn gói)
  items: CostItem[]
  createdAt: string
}
