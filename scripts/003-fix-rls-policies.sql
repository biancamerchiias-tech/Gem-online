-- Permitir acesso publico temporariamente (sem autenticacao)
-- Isso permite que o sistema funcione enquanto nao ha autenticacao implementada

-- Remover politicas antigas que exigem autenticacao
DROP POLICY IF EXISTS "Usuários autenticados podem ver todos os alunos" ON alunos;
DROP POLICY IF EXISTS "Usuários autenticados podem criar alunos" ON alunos;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar alunos" ON alunos;
DROP POLICY IF EXISTS "Usuários autenticados podem deletar alunos" ON alunos;

DROP POLICY IF EXISTS "Usuários autenticados podem ver todas as fases" ON fases;
DROP POLICY IF EXISTS "Usuários autenticados podem criar fases" ON fases;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar fases" ON fases;
DROP POLICY IF EXISTS "Usuários autenticados podem deletar fases" ON fases;

DROP POLICY IF EXISTS "Usuários autenticados podem ver todos os hinos" ON hinos;
DROP POLICY IF EXISTS "Usuários autenticados podem criar hinos" ON hinos;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar hinos" ON hinos;
DROP POLICY IF EXISTS "Usuários autenticados podem deletar hinos" ON hinos;

DROP POLICY IF EXISTS "Usuários autenticados podem ver todas as avaliações" ON avaliacoes;
DROP POLICY IF EXISTS "Usuários autenticados podem criar avaliações" ON avaliacoes;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar avaliações" ON avaliacoes;
DROP POLICY IF EXISTS "Usuários autenticados podem deletar avaliações" ON avaliacoes;

DROP POLICY IF EXISTS "Usuários autenticados podem ver todas as lições" ON licoes;
DROP POLICY IF EXISTS "Usuários autenticados podem criar lições" ON licoes;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar lições" ON licoes;
DROP POLICY IF EXISTS "Usuários autenticados podem deletar lições" ON licoes;

DROP POLICY IF EXISTS "Instrutores podem ver todos os instrutores" ON instrutores;
DROP POLICY IF EXISTS "Instrutores podem atualizar seus próprios dados" ON instrutores;

-- Criar novas politicas que permitem acesso publico
-- ALUNOS
CREATE POLICY "Acesso publico para leitura de alunos" ON alunos FOR SELECT USING (true);
CREATE POLICY "Acesso publico para criacao de alunos" ON alunos FOR INSERT WITH CHECK (true);
CREATE POLICY "Acesso publico para atualizacao de alunos" ON alunos FOR UPDATE USING (true);
CREATE POLICY "Acesso publico para exclusao de alunos" ON alunos FOR DELETE USING (true);

-- FASES
CREATE POLICY "Acesso publico para leitura de fases" ON fases FOR SELECT USING (true);
CREATE POLICY "Acesso publico para criacao de fases" ON fases FOR INSERT WITH CHECK (true);
CREATE POLICY "Acesso publico para atualizacao de fases" ON fases FOR UPDATE USING (true);
CREATE POLICY "Acesso publico para exclusao de fases" ON fases FOR DELETE USING (true);

-- HINOS
CREATE POLICY "Acesso publico para leitura de hinos" ON hinos FOR SELECT USING (true);
CREATE POLICY "Acesso publico para criacao de hinos" ON hinos FOR INSERT WITH CHECK (true);
CREATE POLICY "Acesso publico para atualizacao de hinos" ON hinos FOR UPDATE USING (true);
CREATE POLICY "Acesso publico para exclusao de hinos" ON hinos FOR DELETE USING (true);

-- AVALIACOES
CREATE POLICY "Acesso publico para leitura de avaliacoes" ON avaliacoes FOR SELECT USING (true);
CREATE POLICY "Acesso publico para criacao de avaliacoes" ON avaliacoes FOR INSERT WITH CHECK (true);
CREATE POLICY "Acesso publico para atualizacao de avaliacoes" ON avaliacoes FOR UPDATE USING (true);
CREATE POLICY "Acesso publico para exclusao de avaliacoes" ON avaliacoes FOR DELETE USING (true);

-- LICOES
CREATE POLICY "Acesso publico para leitura de licoes" ON licoes FOR SELECT USING (true);
CREATE POLICY "Acesso publico para criacao de licoes" ON licoes FOR INSERT WITH CHECK (true);
CREATE POLICY "Acesso publico para atualizacao de licoes" ON licoes FOR UPDATE USING (true);
CREATE POLICY "Acesso publico para exclusao de licoes" ON licoes FOR DELETE USING (true);

-- INSTRUTORES
CREATE POLICY "Acesso publico para leitura de instrutores" ON instrutores FOR SELECT USING (true);
CREATE POLICY "Acesso publico para criacao de instrutores" ON instrutores FOR INSERT WITH CHECK (true);
CREATE POLICY "Acesso publico para atualizacao de instrutores" ON instrutores FOR UPDATE USING (true);
CREATE POLICY "Acesso publico para exclusao de instrutores" ON instrutores FOR DELETE USING (true);
