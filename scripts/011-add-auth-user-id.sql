-- Add auth_user_id column to aluno_credentials table
-- This links aluno credentials to Supabase Auth users for Gmail-based authentication

ALTER TABLE aluno_credentials 
ADD COLUMN IF NOT EXISTS auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create an index for faster lookups
CREATE INDEX IF NOT EXISTS idx_aluno_credentials_auth_user_id 
ON aluno_credentials(auth_user_id);

-- Update RLS policies to allow linking auth users
ALTER TABLE aluno_credentials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Alunos podem ver suas próprias credenciais" ON aluno_credentials;
CREATE POLICY "Alunos podem ver suas próprias credenciais" 
ON aluno_credentials 
FOR SELECT 
TO authenticated 
USING (auth_user_id = auth.uid());

DROP POLICY IF EXISTS "Instrutores podem ver todas as credenciais" ON aluno_credentials;
CREATE POLICY "Instrutores podem ver todas as credenciais" 
ON aluno_credentials 
FOR SELECT 
TO authenticated 
USING (true);
