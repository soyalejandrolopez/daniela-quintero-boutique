export interface Toast {
  id: number
  message: string
  icon?: string
}

let toastId = 0

export const useToast = () => {
  const toasts = useState<Toast[]>('toasts', () => [])

  function push(message: string, icon = '✓') {
    const id = ++toastId
    toasts.value.push({ id, message, icon })
    setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id)
    }, 2600)
  }

  return { toasts, push }
}
