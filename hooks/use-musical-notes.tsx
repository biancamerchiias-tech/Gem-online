"use client"

import { useState, useCallback } from "react"

interface Note {
  id: number
  x: number
  y: number
  symbol: string
  color: string
}

export function useMusicalNotes() {
  const [notes, setNotes] = useState<Note[]>([])

  const triggerNotes = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const symbols = ["♪", "♫", "♬", "♩"]
    const colors = [
      "text-primary",
      "text-chart-3", 
      "text-success",
      "text-accent",
    ]

    let clientX: number, clientY: number
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else {
      clientX = e.clientX
      clientY = e.clientY
    }

    const newNotes: Note[] = Array.from({ length: 5 }, (_, i) => ({
      id: Date.now() + i,
      x: clientX + (Math.random() - 0.5) * 60,
      y: clientY + (Math.random() - 0.5) * 30,
      symbol: symbols[Math.floor(Math.random() * symbols.length)],
      color: colors[Math.floor(Math.random() * colors.length)],
    }))

    setNotes(prev => [...prev, ...newNotes])

    setTimeout(() => {
      setNotes(prev => prev.filter(n => !newNotes.find(nn => nn.id === n.id)))
    }, 800)
  }, [])

  return { notes, triggerNotes }
}

export function MusicalNotesContainer({ notes }: { notes: Note[] }) {
  if (notes.length === 0) return null
  
  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes musicalNoteFloat {
            0% {
              opacity: 1;
              transform: translateY(0) scale(1) rotate(0deg);
            }
            100% {
              opacity: 0;
              transform: translateY(-80px) scale(1.3) rotate(15deg);
            }
          }
        `
      }} />
      {notes.map((note) => (
        <div
          key={note.id}
          className={`absolute text-2xl ${note.color}`}
          style={{
            left: note.x,
            top: note.y,
            animation: "musicalNoteFloat 0.8s ease-out forwards",
          }}
        >
          {note.symbol}
        </div>
      ))}
    </div>
  )
}
