# USAI

Plataforma de aluguel entre moradores do mesmo condominio.

O objetivo do projeto e permitir que condominios utilizem uma plataforma privada para que moradores anunciem itens ociosos, solicitem locacoes e acompanhem todo o fluxo dentro do proprio predio.

## Stack

- Backend: Node.js + Express
- Frontend: React + Vite
- Banco de dados: MySQL

## Estrutura do projeto

- `backend`: API REST, autenticacao, regras de negocio e conexao com MySQL
- `frontend`: interface web da plataforma
- `database`: schema SQL com tabelas e seeds iniciais
- `DEPLOY.md`: guia de deploy, restart, atualizacao e operacao em producao

## Requisitos

Antes de rodar o projeto, tenha instalado:

- Node.js 18+ ou superior
- npm
- MySQL 8+ ou XAMPP com MySQL ativo

## Portas padrao

- Backend: `http://localhost:3333`
- Frontend: `http://localhost:5173`
- MySQL: `localhost:3306`

## Como colocar tudo para funcionar

## 1. Subir o banco de dados

Se estiver usando XAMPP:

1. Abra o painel do XAMPP.
2. Inicie o `Apache` se quiser usar o phpMyAdmin.
3. Inicie o `MySQL`.

Crie o banco `condorent` e rode o schema.

Voce pode fazer isso de duas formas.

### Opcao A. Pelo phpMyAdmin

1. Acesse `http://localhost/phpmyadmin`
2. Crie o banco com o nome `condorent`
3. Abra a aba `Importar`
4. Selecione o arquivo `database/schema.sql`
5. Execute a importacao

### Opcao B. Pelo terminal MySQL

```bash
mysql -u root -p
```

Depois:

```sql
CREATE DATABASE IF NOT EXISTS condorent;
USE condorent;
SOURCE database/schema.sql;
```

Se estiver no Windows com XAMPP, um caminho comum e:

```powershell
C:\xampp\mysql\bin\mysql.exe -u root condorent < C:\Users\gvw\Desktop\usai-projeto\database\schema.sql
```

## 2. Configurar o backend

Entre na pasta do backend:

```bash
cd backend
```

Instale as dependencias:

```bash
npm install
```

Crie o arquivo `.env` com base no exemplo:

```bash
copy .env.example .env
```

Se estiver no PowerShell e o comando acima nao funcionar:

```powershell
Copy-Item .env.example .env
```

Edite o arquivo `backend/.env`.

Exemplo para XAMPP com MySQL local:

```env
PORT=3333
DB_HOST=localhost
DB_PORT=3306
DB_NAME=condorent
DB_USER=root
DB_PASSWORD=
FRONTEND_URL=http://localhost:5173
JWT_SECRET=troque-esta-chave-por-uma-forte
JWT_EXPIRES_IN=7d
MANAGEMENT_INVITE_CODE=condorent-gestao
```

Observacoes:

- Se seu `root` do MySQL nao tiver senha, deixe `DB_PASSWORD=` vazio
- Se seu MySQL tiver senha, preencha o valor correto
- O `JWT_SECRET` deve ser alterado em ambiente real

## 3. Rodar o backend

Ainda dentro da pasta `backend`, execute:

```bash
npm run dev
```

Ou, se preferir sem watch:

```bash
npm start
```

Se tudo estiver certo, a API sobe em:

```text
http://localhost:3333
```

Teste rapido:

```text
http://localhost:3333/health
```

Se abrir um JSON com status da API, o backend esta funcionando.

## 4. Configurar e rodar o frontend

Abra outro terminal e entre na pasta do frontend:

```bash
cd frontend
```

Instale as dependencias:

```bash
npm install
```

Suba a aplicacao:

```bash
npm run dev
```

O frontend deve abrir em:

```text
http://localhost:5173
```

## Fluxo de subida recomendado

Use esta ordem sempre:

1. Subir o MySQL
2. Importar ou garantir que o schema foi executado
3. Configurar o `.env` do backend
4. Rodar o backend
5. Rodar o frontend
6. Abrir `http://localhost:5173`

## Credenciais iniciais

O schema cria um usuario administrativo padrao para o primeiro acesso:

- e-mail: `sindico@usai.local`
- senha: `123456`

Tambem cria um morador padrao para testes:

- e-mail: `morador@usai.local`
- senha: `123456`

Esse usuario entra na plataforma e acessa a area de gestao do condominio.

## Seed inicial do banco

O arquivo `database/schema.sql` ja cria dados base para facilitar demonstracao e testes:

- condominio `Jardim das Palmeiras`
- usuario administrador padrao
- morador padrao
- categorias de itens
- sem itens publicados por padrao

## Resetar a base de testes

Se quiser limpar usuarios extras, chats, locacoes e itens ja criados, mantendo apenas o sindico padrao e um morador padrao, rode:

```bash
mysql -u root condorent < database/reset-test-data.sql
```

No XAMPP no Windows, um exemplo comum e:

```powershell
C:\xampp\mysql\bin\mysql.exe -u root condorent < C:\Users\gvw\Desktop\usai-projeto\database\reset-test-data.sql
```

## O que o sindico faz primeiro

Depois de entrar com o usuario administrativo:

1. Acesse a area de `Gestao`
2. Crie usuarios para os moradores
3. Entregue o login para cada morador
4. Os moradores entram pela mesma tela inicial

## Rotas principais da API

### Autenticacao

- `POST /auth/login`
- `GET /auth/me`

### Administracao

- `GET /admin/users`
- `POST /admin/users`
- `PATCH /admin/users/:id/status`

### Itens

- `GET /items`
- `POST /items`
- `PUT /items/:id`
- `DELETE /items/:id`

### Locacoes

- `GET /rentals`
- `POST /rentals`
- `PATCH /rentals/:id/status`

### Apoio

- `GET /categories`
- `GET /condominiums`
- `GET /dashboard`

## Roteiro de teste completo

Se quiser validar o sistema ponta a ponta:

1. Entre com `sindico@usai.local`
2. Crie um morador no painel de gestao
3. Faça login com esse morador
4. Anuncie um item
5. Crie ou use outro morador
6. Faça uma solicitacao de locacao
7. Volte com o dono do item
8. Aprove a locacao
9. Marque como ativa
10. Conclua a devolucao

## Problemas comuns

### Porta `3333` ja esta em uso

Isso significa que o backend ja esta rodando.

No Windows, voce pode verificar:

```powershell
netstat -ano | findstr :3333
```

E encerrar o processo:

```powershell
taskkill /PID SEU_PID /F
```

### Erro de conexao com MySQL

Revise:

- se o MySQL esta ligado
- se o banco `condorent` existe
- se o schema foi importado
- se `DB_USER` e `DB_PASSWORD` estao corretos no `.env`

### Frontend sobe, mas a API nao responde

Confirme:

- se o backend esta rodando em `http://localhost:3333`
- se o endpoint `http://localhost:3333/health` responde
- se o `FRONTEND_URL` do backend esta configurado como `http://localhost:5173`

## Scripts

### Backend

```bash
npm run dev
npm start
```

### Frontend

```bash
npm run dev
npm run build
npm run preview
```

## Situacao atual do MVP

O projeto ja possui:

- login unico para administrador e moradores
- painel do sindico para criar e bloquear usuarios
- cadastro e gerenciamento de itens
- vitrine de itens por categoria
- solicitacao e acompanhamento de locacoes
- painel de alugueis com status e acoes
- perfil do usuario

## Proximos passos recomendados

- upload real de imagens
- agenda de disponibilidade por item
- avaliacoes entre moradores
- notificacoes
- pagamentos online
- dashboard SaaS para venda da plataforma a condominios
