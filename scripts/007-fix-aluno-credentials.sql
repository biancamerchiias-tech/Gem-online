-- Fix aluno_credentials table columns
-- Add codigo_acesso and senha columns if they don't exist
-- Remove old email and senha_hash columns if they exist

DO $$ 
BEGIN
  -- Add codigo_acesso column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'aluno_credentials' AND column_name = 'codigo_acesso') THEN
    ALTER TABLE aluno_credentials ADD COLUMN codigo_acesso TEXT UNIQUE;
  END IF;

  -- Add senha column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'aluno_credentials' AND column_name = 'senha') THEN
    ALTER TABLE aluno_credentials ADD COLUMN senha TEXT;
  END IF;

  -- Add sequencia_dias column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'aluno_credentials' AND column_name = 'sequencia_dias') THEN
    ALTER TABLE aluno_credentials ADD COLUMN sequencia_dias INTEGER DEFAULT 0;
  END IF;

  -- Drop old columns if they exist
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'aluno_credentials' AND column_name = 'email') THEN
    ALTER TABLE aluno_credentials DROP COLUMN email;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'aluno_credentials' AND column_name = 'senha_hash') THEN
    ALTER TABLE aluno_credentials DROP COLUMN senha_hash;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'aluno_credentials' AND column_name = 'streak_dias') THEN
    ALTER TABLE aluno_credentials DROP COLUMN streak_dias;
  END IF;
END $$;

-- Make aluno_id unique if not already
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'aluno_credentials_aluno_id_key') THEN
    ALTER TABLE aluno_credentials ADD CONSTRAINT aluno_credentials_aluno_id_key UNIQUE (aluno_id);
  END IF;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;
