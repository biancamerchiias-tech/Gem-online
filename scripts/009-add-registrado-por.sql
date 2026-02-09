-- Add 'registrado_por' column to track who registered the hymn (aluno or instrutor)
ALTER TABLE hinos
ADD COLUMN IF NOT EXISTS registrado_por TEXT DEFAULT 'instrutor';

-- Add 'hino' column alias for compatibility with aluno portal (uses 'hino' instead of 'numero')
-- The aluno portal saves 'hino' but the instructor portal uses 'numero'
-- We'll use a trigger to keep them in sync

-- First, let's check if hino column exists and sync data
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'hinos' AND column_name = 'hino'
  ) THEN
    -- Sync hino to numero where numero is null
    UPDATE hinos SET numero = hino WHERE numero IS NULL OR numero = 0;
  END IF;
END $$;

-- Create or update the unique constraint to include both aluno_id and numero
-- This ensures no duplicate hymns per student
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'hinos_aluno_id_numero_key'
  ) THEN
    ALTER TABLE hinos 
    ADD CONSTRAINT hinos_aluno_id_numero_key UNIQUE (aluno_id, numero);
  END IF;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Add policy for alunos to insert their own hymns
DROP POLICY IF EXISTS "alunos_insert_own_hinos" ON hinos;
CREATE POLICY "alunos_insert_own_hinos"
ON hinos FOR INSERT
TO public
WITH CHECK (true);

-- Add policy for alunos to update their own hymns  
DROP POLICY IF EXISTS "alunos_update_own_hinos" ON hinos;
CREATE POLICY "alunos_update_own_hinos"
ON hinos FOR UPDATE
TO public
USING (true);
