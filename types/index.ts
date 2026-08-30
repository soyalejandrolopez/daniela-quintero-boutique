export interface Product {
  id: number
  slug: string
  name: string
  description: string
  price: number
  category: string
  line: string
  size: string
  emoji: string
  gradient: string[]
  image: string
  featured: boolean
  active: boolean
  created_at?: string
}

export interface CartItem {
  id: number
  slug: string
  name: string
  price: number
  size: string
  emoji: string
  gradient: string[]
  image: string
  qty: number
  line?: string
}

export interface Category {
  slug: string
  name: string
  emoji: string
  blurb: string
  count: number
  lines: string[]
}

export interface OrderItem {
  slug: string
  name: string
  price: number
  size: string
  emoji: string
  qty: number
}

export interface Order {
  id: number
  customer_name: string
  customer_phone: string
  customer_city: string
  customer_note: string
  items: OrderItem[]
  total: number
  status: string
  created_at: string
}

export interface StoreSettings {
  whatsappNumber: string
  storeName: string
  welcomeMessage: string
}

export interface AdminUser {
  id: number | string
  username: string
  name?: string
}
