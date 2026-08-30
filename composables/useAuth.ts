import type { AdminUser } from '~/types'

export const useAuth = () => {
  const user = useState<AdminUser | null>('auth-user', () => null)

  async function refresh() {
    try {
      const data = await $fetch<{ user: AdminUser | null }>('/api/auth/me')
      user.value = data.user
    } catch {
      user.value = null
    }
    return user.value
  }

  async function login(username: string, password: string) {
    const data = await $fetch<{ user: AdminUser }>('/api/auth/login', {
      method: 'POST',
      body: { username, password },
    })
    user.value = data.user
    return data.user
  }

  async function logout() {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      /* ignore */
    }
    user.value = null
    return navigateTo('/')
  }

  return { user, refresh, login, logout }
}
