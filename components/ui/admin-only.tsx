"use client"

import { useAuth } from "@/lib/auth-context"
import type { ReactNode } from "react"

interface AdminOnlyProps {
  children: ReactNode
  fallback?: ReactNode
}

export function AdminOnly({ children, fallback = null }: AdminOnlyProps) {
  const { isAdmin, loading } = useAuth()

  if (loading) return null
  if (!isAdmin) return <>{fallback}</>

  return <>{children}</>
}

export function InstrutorOnly({ children, fallback = null }: AdminOnlyProps) {
  const { isInstrutor, loading } = useAuth()

  if (loading) return null
  if (!isInstrutor) return <>{fallback}</>

  return <>{children}</>
}
