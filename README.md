# GEM - Grupo de Ensino Musical

Sistema de acompanhamento e gestao de alunos de musica.

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app)

## Funcionalidades

- **Login unificado** - Acesso unico para alunos e administradores
- **Dashboard administrativo** - Visao geral de alunos, fases e hinos
- **Gestao de alunos** - Cadastro, edicao e acompanhamento de progresso
- **Fases MSA** - Controle de fases do Metodo para Solfejar e Aplicar
- **Hinos** - Acompanhamento de hinos estudados
- **App do Aluno** - Interface gamificada para alunos acompanharem seu progresso

## Tecnologias

- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Supabase (Auth + Database)
- shadcn/ui

## Rotas

| Rota | Descricao |
|------|-----------|
| `/login` | Pagina de login (entrada principal) |
| `/dashboard` | Dashboard administrativo |
| `/alunos` | Lista de alunos |
| `/alunos/novo` | Cadastrar novo aluno |
| `/alunos/[id]` | Perfil do aluno |
| `/fases` | Visao geral das fases |
| `/hinos` | Visao geral dos hinos |
| `/usuarios` | Gestao de usuarios (admin) |
| `/aluno` | App do aluno (gamificado) |

## Variaveis de Ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```
