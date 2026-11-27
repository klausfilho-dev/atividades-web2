ATIVIDADE 03 — NESTJS + POSTGRESQL + TYPEORM

ESTRUTURA
Este backend mantém o CRUD de Tarefas e acrescenta o CRUD de Projetos.
Os dois módulos usam Repository do TypeORM e persistem no PostgreSQL.

PASSO A PASSO
1. Abra um terminal dentro desta pasta backend.
2. Execute: npm install
3. Confira se o Docker Desktop está aberto.
4. Na pasta acima desta (onde está o docker-compose.yml), execute:
   docker compose up -d db
5. Gere a migration inicial:
   npm run migration:generate -- src/migrations/CreateTarefasEProjetos
6. Execute a migration:
   npm run migration:run
7. Opcionalmente, carregue os dados iniciais:
   npm run seed
   ATENÇÃO: o seed limpa as tabelas tarefas e projetos antes de inserir os exemplos.
8. Inicie a API:
   npm run start:dev

ENDPOINTS
Tarefas: /api/tarefas
Projetos: /api/projetos

IMPORTANTE SOBRE O DOCKER
O docker-compose.yml fica um nível acima desta pasta backend. Estando dentro
de backend, também é possível subir o banco com:
docker compose -f ../docker-compose.yml up -d db

CONFIGURAÇÃO DO BANCO
src/data-source.ts está alinhado ao serviço db do compose:
host localhost, porta 5432, usuário postgres, senha postgres, banco todo.
