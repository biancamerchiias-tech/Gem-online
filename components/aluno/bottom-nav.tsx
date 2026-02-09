"use client"

import { Home, BookOpen, Music2, Trophy } from "lucide-react"

interface BottomNavProps {
  activeTab: 'inicio' | 'aulas' | 'hinos' | 'ranking'
  onTabChange: (tab: 'inicio' | 'aulas' | 'hinos' | 'ranking') => void
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs = [
    { id: 'inicio' as const, label: 'Inicio', icon: Home },
    { id: 'aulas' as const, label: 'Fases', icon: BookOpen },
    { id: 'hinos' as const, label: 'Hinos', icon: Music2 },
    { id: 'ranking' as const, label: 'Ranking', icon: Trophy },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-sm border-t border-purple-500/20 z-50 pb-safe">
      <div className="flex items-center justify-around py-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id
          const Icon = tab.icon
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all
                ${isActive 
                  ? 'bg-gradient-to-t from-amber-500/20 to-transparent' 
                  : 'hover:bg-slate-800/50'
                }
              `}
            >
              <div className={`
                p-2 rounded-xl transition-all
                ${isActive 
                  ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/30' 
                  : 'bg-slate-800'
                }
              `}>
                <Icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              </div>
              <span className={`text-xs font-medium ${isActive ? 'text-amber-400' : 'text-slate-500'}`}>
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
