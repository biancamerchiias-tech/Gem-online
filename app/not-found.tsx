import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home, ArrowLeft } from "lucide-react"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-primary">404</h1>
        <h2 className="mt-4 text-2xl font-semibold text-foreground">Pagina nao encontrada</h2>
        <p className="mt-2 text-muted-foreground">
          A pagina que voce esta procurando nao existe ou foi removida.
        </p>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href="/app/login">
              <Home className="mr-2 h-4 w-4" />
              Ir para o Login
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/app/alunos">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Ver Alunos
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
