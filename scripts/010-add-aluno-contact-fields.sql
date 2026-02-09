-- Add missing columns to alunos table for first access support
DO $$ 
BEGIN
  -- Add telefone column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'alunos' AND column_name = 'telefone') THEN
    ALTER TABLE alunos ADD COLUMN telefone TEXT;
  END IF;

  -- Add email_pessoal column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'alunos' AND column_name = 'email_pessoal') THEN
    ALTER TABLE alunos ADD COLUMN email_pessoal TEXT;
  END IF;

  -- Add data_nascimento column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'alunos' AND column_name = 'data_nascimento') THEN
    ALTER TABLE alunos ADD COLUMN data_nascimento DATE;
  END IF;
END $$;
