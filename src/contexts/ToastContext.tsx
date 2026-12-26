import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import type { TKey } from '../locales'

export interface Toast { id: number; key: TKey; params?: Record<string, string | number>; tone: 'success' | 'info' | 'warn' }
type Push = (key: TKey, params?: Toast['params'], tone?: Toast['tone']) => void
const Ctx = createContext<{ toasts: Toast[]; push: Push; dismiss: (id: number) => void }>(null!)
let uid = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, set] = useState<Toast[]>([])
  const dismiss = useCallback((id: number) => set((t) => t.filter((q) => q.id !== id)), [])
  const push = useCallback<Push>((key, params, tone = 'success') => {
    const id = ++uid
    set((t) => [...t.slice(-2), { id, key, params, tone }])
    setTimeout(() => dismiss(id), 4600)
  }, [dismiss])
  return <Ctx.Provider value={{ toasts, push, dismiss }}>{children}</Ctx.Provider>
}
export const useToasts = () => useContext(Ctx)
export const useToast = () => useContext(Ctx).push
