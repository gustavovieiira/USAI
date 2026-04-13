# Documento do Projeto

## Identificacao

- Nome do projeto: `USAI`
- Tipo: Plataforma web para locacao interna entre moradores de condominios
- Repositorio individual no GitHub: [https://github.com/gustavovieiira/USAI](https://github.com/gustavovieiira/USAI)
- Autor: Gustavo Vieira Wesolowski

## Resumo do projeto

A USAI e uma plataforma digital criada para permitir que moradores de um mesmo condominio anunciem, solicitem e acompanhem locacoes de itens de forma privada, organizada e segura. A proposta central e transformar objetos ociosos em oportunidades de uso compartilhado dentro do proprio predio, reduzindo custos de compra e incentivando uma economia colaborativa local.

## Problema que o projeto resolve

No dia a dia de um condominio, muitos moradores precisam de itens por pouco tempo, como ferramentas, utensilios, eletronicos, equipamentos para eventos e objetos infantis. Ao mesmo tempo, varios desses itens permanecem parados dentro dos apartamentos. Sem uma plataforma apropriada, esse intercambio costuma acontecer de forma desorganizada, sem controle, sem historico e sem seguranca operacional.

## Solucao proposta

A USAI oferece um ambiente privado por condominio para:

- publicar itens para locacao;
- buscar itens por categoria;
- conversar com o proprietario pelo chat;
- solicitar locacoes;
- acompanhar pagamento e status da locacao;
- registrar historico de uso;
- permitir controle administrativo pelo sindico;
- centralizar fluxo financeiro da plataforma em um painel exclusivo da USAI.

## Publico-alvo

- moradores de condominios residenciais;
- sindicos e administradores;
- operacao interna da USAI para controle financeiro, repasses e auditoria.

## Objetivos

### Objetivo geral

Criar uma plataforma web funcional para conectar moradores de um mesmo condominio em um fluxo controlado de locacao de itens.

### Objetivos especificos

- permitir cadastro e autenticacao de usuarios com perfis diferentes;
- possibilitar anuncio, edicao e remocao de itens;
- disponibilizar vitrine de busca por categorias;
- oferecer chat entre locatario e proprietario;
- registrar solicitacoes e status da locacao;
- preparar fluxo de pagamento e repasse;
- disponibilizar painel administrativo da plataforma para controle financeiro.

## Funcionalidades principais

- login com perfis distintos: morador, sindico e administrador da plataforma;
- publicacao de itens com fotos;
- exploracao da vitrine com categorias e filtros;
- chat por morador com contextualizacao por item;
- solicitacao de locacao com selecao de item e datas;
- fluxo de status da locacao:
  - solicitado
  - aprovado
  - pago
  - aguardando retirada
  - em uso
  - concluido
- painel de gestao do sindico para usuarios e moderacao de anuncios;
- painel financeiro exclusivo da USAI para:
  - acompanhar entradas;
  - visualizar repasses pendentes;
  - aprovar ou negar solicitacoes;
  - consultar repasses realizados;
  - visualizar relatorios financeiros.

## Tecnologias utilizadas

- Frontend: React + Vite
- Backend: Node.js + Express
- Banco de dados: MySQL
- Autenticacao: JWT com cookies
- Hospedagem/testes web: DigitalOcean

## Estrutura do sistema

- `frontend/`: interface web da plataforma
- `backend/`: API, regras de negocio, autenticacao e integracoes
- `database/`: schema SQL e scripts de apoio
- `README.md`: guia geral do projeto
- `DEPLOY.md`: guia de deploy e operacao
- `PAGAMENTOS-ASAAS.md`: proposta de integracao financeira com Asaas

## Diferenciais do projeto

- ambiente privado por condominio;
- experiencia separada por perfil de usuario;
- controle operacional de locacao ponta a ponta;
- historico de uso e repasse;
- painel financeiro proprio da plataforma, separado da experiencia do morador.

## Status atual

O projeto se encontra funcional em ambiente local e com possibilidade de deploy web para demonstracao. A plataforma ja contempla os principais fluxos operacionais, incluindo autenticacao, anuncios, chat, locacao, controle por sindico e painel financeiro da USAI.

## Consideracoes finais

A USAI foi pensada para resolver um problema real de uso compartilhado em condominios, trazendo organizacao, seguranca e rastreabilidade para um processo que normalmente ocorre de maneira informal. O sistema tambem foi estruturado para evoluir futuramente com integracao de pagamento, repasse automatico e maior controle administrativo.
