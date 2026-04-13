# Deploy e Operacao

Guia pratico para publicar, reiniciar, atualizar e manter a plataforma USAI no ar.

Ambiente atual de referencia:

- Dominio: `usainet.com.br`
- Servidor: DigitalOcean Droplet
- IP: `157.230.92.221`
- Backend: Node.js + Express com `pm2`
- Frontend: React + Vite buildado em `dist`
- Proxy: `nginx`
- Banco: MySQL 8
- SSL: Let's Encrypt

## Estrutura em producao

No servidor, o projeto fica assim:

```text
/var/www/usai/
  backend/
  frontend/
  database/
```

Arquivos importantes:

- Backend: `/var/www/usai/backend`
- Frontend: `/var/www/usai/frontend`
- Build do frontend: `/var/www/usai/frontend/dist`
- Config do nginx: `/etc/nginx/sites-available/usai`
- Site habilitado no nginx: `/etc/nginx/sites-enabled/usai`

## Acessar o servidor

Do seu computador:

```powershell
ssh root@157.230.92.221
```

## Comandos mais usados

### Ver status do backend

```bash
pm2 status
```

### Reiniciar o backend

```bash
pm2 restart usai-backend --update-env
```

### Ver logs do backend

```bash
pm2 logs usai-backend --lines 100
```

Se quiser sair dos logs ao vivo:

```text
Ctrl + C
```

### Ver logs salvos do PM2

```bash
cat /root/.pm2/logs/usai-backend-out.log
cat /root/.pm2/logs/usai-backend-error.log
```

### Testar se a API esta respondendo no servidor

```bash
curl http://127.0.0.1:3333/health
```

### Testar a API pelo dominio

```bash
curl https://usainet.com.br/api/health
```

### Testar configuracao do nginx

```bash
nginx -t
```

### Recarregar o nginx

```bash
systemctl reload nginx
```

### Ver status do nginx

```bash
systemctl status nginx
```

### Ver status do MySQL

```bash
systemctl status mysql
```

### Reiniciar MySQL

```bash
systemctl restart mysql
```

## Como ligar a aplicacao novamente

Se o servidor reiniciar ou o processo cair, use esta ordem:

1. Conferir o MySQL
2. Conferir o backend no PM2
3. Conferir o nginx

### 1. MySQL

```bash
systemctl status mysql
```

Se precisar:

```bash
systemctl restart mysql
```

### 2. Backend

```bash
pm2 status
pm2 restart usai-backend --update-env
```

### 3. Nginx

```bash
nginx -t
systemctl reload nginx
```

### 4. Teste final

```bash
curl http://127.0.0.1:3333/health
curl https://usainet.com.br/api/health
```

Depois abra no navegador:

- `https://usainet.com.br`

## Como subir atualizacoes de codigo

Sempre que fizer ajuste no projeto local, use este fluxo.

### 1. Atualize o codigo localmente

No seu computador, edite o projeto em:

```text
C:\Users\gvw\Desktop\usai-projeto
```

### 2. Se mudou o frontend, gere e teste localmente

```powershell
cd C:\Users\gvw\Desktop\usai-projeto\frontend
npm run build
```

### 3. Envie os arquivos alterados para o servidor

Exemplos:

#### Backend

```powershell
scp -r C:\Users\gvw\Desktop\usai-projeto\backend\src root@157.230.92.221:/var/www/usai/backend/
scp C:\Users\gvw\Desktop\usai-projeto\backend\package.json root@157.230.92.221:/var/www/usai/backend/
scp C:\Users\gvw\Desktop\usai-projeto\backend\package-lock.json root@157.230.92.221:/var/www/usai/backend/
```

#### Frontend

```powershell
scp -r C:\Users\gvw\Desktop\usai-projeto\frontend\src root@157.230.92.221:/var/www/usai/frontend/
scp C:\Users\gvw\Desktop\usai-projeto\frontend\package.json root@157.230.92.221:/var/www/usai/frontend/
scp C:\Users\gvw\Desktop\usai-projeto\frontend\package-lock.json root@157.230.92.221:/var/www/usai/frontend/
scp C:\Users\gvw\Desktop\usai-projeto\frontend\vite.config.js root@157.230.92.221:/var/www/usai/frontend/
scp C:\Users\gvw\Desktop\usai-projeto\frontend\index.html root@157.230.92.221:/var/www/usai/frontend/
```

#### Banco

Se alterar o schema:

```powershell
scp C:\Users\gvw\Desktop\usai-projeto\database\schema.sql root@157.230.92.221:/var/www/usai/database/
```

### 4. Instale dependencias no servidor, se mudou `package.json`

#### Backend

```bash
cd /var/www/usai/backend
npm install
```

#### Frontend

```bash
cd /var/www/usai/frontend
npm install
```

### 5. Se mudou o backend

Reinicie o processo:

```bash
cd /var/www/usai/backend
pm2 restart usai-backend --update-env
```

### 6. Se mudou o frontend

Gere a build nova:

```bash
cd /var/www/usai/frontend
npm run build
```

Depois recarregue o nginx:

```bash
systemctl reload nginx
```

### 7. Valide

```bash
curl http://127.0.0.1:3333/health
curl https://usainet.com.br/api/health
```

Abra no navegador:

- `https://usainet.com.br`

## Como atualizar variaveis de ambiente

Edite o arquivo:

```bash
nano /var/www/usai/backend/.env
```

Depois reinicie o backend:

```bash
pm2 restart usai-backend --update-env
```

## Arquivo `.env` de producao

Referencia do backend:

```env
NODE_ENV=production
PORT=3333

FRONTEND_URL=https://usainet.com.br

JWT_SECRET=troque-por-uma-chave-grande-e-forte
JWT_EXPIRES_IN=7d
ALLOW_SETUP_ADMIN_ROUTE=false
AUTH_COOKIE_NAME=condorent_session
AUTH_COOKIE_SECURE=true

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=condorent
DB_USER=mtlusai
DB_PASSWORD=sua_senha_real_do_mysql
```

## Como importar o banco novamente

Se precisar recriar ou reaplicar o schema:

```bash
mysql -u mtlusai -p condorent < /var/www/usai/database/schema.sql
```

Se estiver ajustando banco em ambiente real, faca isso com cuidado para nao sobrescrever dados de usuarios.

## Como verificar SSL

O certificado foi emitido com `certbot`.

Para renovar manualmente em teste:

```bash
certbot renew --dry-run
```

Para verificar a configuracao:

```bash
certbot certificates
```

## Como garantir que o backend sobe sozinho ao reiniciar o servidor

Execute uma vez:

```bash
pm2 startup
```

O sistema vai devolver um comando extra. Rode esse comando tambem.

Depois salve:

```bash
pm2 save
```

## Problemas comuns

### Backend aparece como `online`, mas a API nao responde

Verifique:

```bash
pm2 logs usai-backend --lines 100
cat /root/.pm2/logs/usai-backend-error.log
```

### Erro de conexao com MySQL

Verifique:

```bash
systemctl status mysql
mysql -u mtlusai -p
```

Revise tambem o arquivo:

```bash
/var/www/usai/backend/.env
```

### Site abre, mas login ou API nao funcionam

Verifique:

```bash
curl http://127.0.0.1:3333/health
curl https://usainet.com.br/api/health
nginx -t
```

### Falta memoria no servidor

Esse droplet e pequeno. Em caso de lentidao, travamento ou erro de banco, confira:

```bash
free -h
```

Este ambiente usa swap para ajudar a manter o MySQL e o Node funcionando.

## Backup basico do banco

Para gerar um backup:

```bash
mysqldump -u mtlusai -p condorent > /root/backup-condorent.sql
```

Para baixar depois para seu computador:

```powershell
scp root@157.230.92.221:/root/backup-condorent.sql C:\Users\gvw\Desktop\
```

## Checklist rapido de operacao

### Para reiniciar tudo

```bash
systemctl restart mysql
pm2 restart usai-backend --update-env
systemctl reload nginx
```

### Para validar

```bash
pm2 status
systemctl status mysql
systemctl status nginx
curl http://127.0.0.1:3333/health
curl https://usainet.com.br/api/health
```

### Para publicar uma nova versao

1. Ajustar o codigo no projeto local
2. Enviar os arquivos alterados com `scp`
3. Rodar `npm install` no servidor se mudou dependencia
4. Reiniciar backend com `pm2 restart usai-backend --update-env`
5. Rodar `npm run build` no frontend do servidor
6. Recarregar `nginx`
7. Testar dominio e login
