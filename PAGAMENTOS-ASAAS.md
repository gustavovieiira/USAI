# Proposta de Pagamentos com Asaas

## Objetivo
Usar o Asaas como meio de pagamento da Usai para cobrar locacoes entre moradores, confirmar o pagamento dentro da plataforma e permitir o repasse posterior para:

- morador dono do item
- condominio
- plataforma Usai

## Motivo da escolha
O Asaas se encaixa bem no modelo da Usai porque oferece:

- Pix
- boleto
- cartao
- checkout e links de pagamento
- webhooks para confirmar o pagamento
- split, se no futuro a operacao quiser dividir no ato do pagamento
- transferencias posteriores, se a Usai quiser receber primeiro e repassar depois

## Modelo recomendado para a Usai
Para a fase atual, o melhor modelo e:

1. O locatario paga pela plataforma.
2. O valor entra primeiro na conta principal da Usai no Asaas.
3. A locacao segue o fluxo operacional da plataforma.
4. Depois da devolucao e conclusao da locacao, a Usai faz o repasse.

Esse modelo combina melhor com a logica do produto, porque evita repassar dinheiro antes da locacao ser realmente concluida.

## Fluxo operacional
1. O morador anuncia um item.
2. Outro morador conversa no chat e solicita a locacao.
3. O dono do item aprova o pedido.
4. A plataforma libera o botao `Realizar pagamento`.
5. O locatario paga via Asaas.
6. O Asaas envia a confirmacao para a Usai via webhook.
7. A locacao muda para `paid`.
8. O dono do item recebe alerta de pagamento confirmado.
9. O dono muda a locacao para `pickup_pending`.
10. O item e retirado.
11. O dono muda para `active`.
12. A devolucao acontece.
13. O dono confirma a devolucao.
14. A locacao muda para `completed`.
15. A Usai calcula e executa o repasse.

## Fluxo financeiro
Exemplo de uma locacao de R$ 100,00:

- R$ 80,00 para o dono do item
- R$ 10,00 para a plataforma
- R$ 10,00 para o condominio

Na pratica:

1. o cliente paga R$ 100,00
2. o valor entra na conta principal da Usai
3. a plataforma registra o valor bruto
4. a plataforma calcula a taxa da Usai
5. a plataforma calcula a taxa do condominio
6. a plataforma calcula o valor liquido do dono do item
7. depois da locacao concluida, a Usai transfere os valores devidos

## Status sugeridos no sistema
- `requested`
- `approved`
- `paid`
- `pickup_pending`
- `active`
- `completed`
- `cancelled`
- `rejected`

## Regras de negocio
- sem pagamento confirmado, a locacao nao pode avancar para retirada
- item com locacao paga, aguardando retirada ou em uso nao pode aceitar novo pedido para o mesmo periodo
- o valor a receber do dono do item deve ser:
  - `valor total da locacao - taxa da plataforma - taxa do condominio`
- ganhos concluidos devem ser somados com base no valor liquido recebido
- todo pagamento e repasse precisa ficar registrado em historico

## Estrutura tecnica sugerida
Criar um modulo `payments` no backend com:

- `POST /payments/checkout`
- `POST /payments/webhook/asaas`
- `GET /payments/:rentalId`
- servico para criar cobranca
- servico para validar webhook
- servico para calcular repasse

## Dados que a plataforma deve guardar
Para cada pagamento:

- `rentalId`
- `provider`
- `providerPaymentId`
- `providerCheckoutUrl`
- `paymentStatus`
- `paymentMethod`
- `paidAt`
- `grossAmount`
- `platformFee`
- `condominiumFee`
- `ownerNetAmount`
- `transferStatus`
- `transferredAt`

## Estrutura de repasse
Modelo recomendado:

1. pagamento confirmado
2. locacao finalizada
3. repasse automatico ou manual assistido

Sugestao de estados de repasse:

- `pending`
- `ready_to_transfer`
- `transferred`
- `failed`

## Vantagens desse modelo
- mais seguro para a operacao
- evita repasse antes da entrega e devolucao
- combina com o fluxo real da locacao
- facilita auditoria
- facilita controle de taxa da plataforma
- facilita controle de taxa do condominio

## Ponto de atencao
Esse documento descreve o fluxo operacional e tecnico. Antes de operar com volume real, e recomendado validar com contador e juridico:

- modelo tributario
- responsabilidade da intermediacao
- regras de repasse
- comprovantes e notas

## Fase de implementacao recomendada
### Fase 1
- botao `Pagar com Asaas`
- criacao da cobranca
- webhook de confirmacao
- mudanca do status para `paid`

### Fase 2
- painel de repasse
- calculo automatico de liquido
- historico financeiro por locacao

### Fase 3
- repasse automatico apos conclusao
- relatorios financeiros
- dashboard para condominio e plataforma

## Resumo executivo
A Usai usa o Asaas para cobrar a locacao. O dinheiro entra primeiro na conta da plataforma. A plataforma confirma o pagamento, conduz o fluxo da locacao e, depois da devolucao, repassa automaticamente o valor liquido para o dono do item e a parte do condominio, mantendo a taxa da Usai.
