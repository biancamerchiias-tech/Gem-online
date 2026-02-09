"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"
import type { UserRole } from "@/lib/types"

interface UserProfile {
  id: string
  email: string
  nome: string | null
  role: UserRole
}

interface AuthContextType {
  user: UserProfile | null
  loading: boolean
  isAdmin: boolean
  isInstrutor: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAdmin: false,
  isInstrutor: false,
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    const supabase = createClient()

    const fetchUser = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser()
        
        if (!isMounted) return
        
        if (authUser) {
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", authUser.id)
            .maybeSingle()

          if (!isMounted) return

          if (profile && !error) {
            setUser({
              id: profile.id,
              email: profile.email,
              nome: profile.nome,
              role: profile.role as UserRole,
            })
          } else {
            // Profile doesnt exist yet, use basic info from auth
            setUser({
              id: authUser.id,
              email: authUser.email || "",
              nome: authUser.user_metadata?.full_name || null,
              role: (authUser.user_metadata?.role as UserRole) || "instrutor",
            })
          }
        }
      } catch (error) {
        // Silently handle errors including AbortError - user will be null
        if (!isMounted) return
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted) return
      
      if (event === "SIGNED_IN" && session?.user) {
        try {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .maybeSingle()

          if (!isMounted) return

          if (profile) {
            setUser({
              id: profile.id,
              email: profile.email,
              nome: profile.nome,
              role: profile.role as UserRole,
            })
          } else {
            // Profile doesnt exist, use auth data
            setUser({
              id: session.user.id,
              email: session.user.email || "",
              nome: session.user.user_metadata?.full_name || null,
              role: (session.user.user_metadata?.role as UserRole) || "instrutor",
            })
          }
        } catch {
          // Silently handle errors
        }
      } else if (event === "SIGNED_OUT") {
        setUser(null)
      }
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  const isAdmin = user?.role === "admin"
  const isInstrutor = user?.role === "instrutor"

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, isInstrutor }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
