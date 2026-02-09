'use client'

import { ReactNode } from 'react'

export default function AlunoLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900">
      {children}
    </div>
  )
}
