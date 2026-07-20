# Entrega - FinTrack

## Visão Geral

Documentação de entrega do Desafio Técnico - FinTrack.

## Como Rodar

### Subir o projeto

```bash
docker compose up -d --build
```

### Acessar

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/q/swagger-ui`


## Bugs Identificados

### 1. Frontend chamava a rota incorreta de transações

Ao rodar o projeto, notei o erro ao buscar as transações na api. Percebi que o backend disponibiliza as rotas de transações em:

```text
/api/transacoes
```

Porém, o frontend chamava:

```text
/api/transacao
```

Dessa maneira, as telas de dashboard e transações não exibiam os dados. A seguinte correção foi aplicada em `frontend/src/services/api.ts`:

Adicionei a constante ROUTES, que armazena as rotas base.
```ts
const ROUTES = {
    transacoes: '/transacoes',
    categorias: '/categorias',
} as const;
```

E as chamadas passaram a usar a constante, exemplos:

```ts
api.get(ROUTES.transacoes);
api.post(ROUTES.transacoes, transacao);
api.put(`${ROUTES.transacoes}/${id}`, transacao);
api.delete(`${ROUTES.transacoes}/${id}`);
api.get(`${ROUTES.transacoes}/resumo`);
```

### 2. Endpoint de resumo financeiro retornava o contrário

Agora, conseguindo visualizar os dados de transações, notei valores discrepantes na tela de dashboard. Ao analisar, a rota que trazia os dados, cheguei no método `calcularResumo`, no backend.

Nele, quando a transação era do tipo `RECEITA`, o valor estava sendo somado em `totalDespesas`, e quando era `DESPESA`, estava sendo somado em `totalReceitas`.

Ajustei a regra para ir somando cada valor no campo correto:

```java
if (t.tipo == TipoTransacao.RECEITA) {
    totalReceitas = totalReceitas.add(t.valor);
} else {
    totalDespesas = totalDespesas.add(t.valor);
}
```

Validei no banco com o SQL

```sql
SELECT sum(valor)
FROM transacao t
WHERE t.tipo = 'RECEITA';
```

### 3. Tabela de últimas transações inconsistente

Ainda no dashboard, percebi que há despesas marcadas em março de 2024, porém em 'Últimas Transações' eram exibidas apenas algumas de janeiro.

O problema era que a API retornava os dados na ordem de cadastro e o frontend simplesmente mostrava as 5 primeiras.

Para corrigir, criei uma função simples, em utils, que ordena as transações pela data mais recente e usa o `id` como desempate quando duas transações têm a mesma data, e chamei a função ao listas as transações, garantindo que de fato as útlimas sejam listadas.


## Decisões Técnicas

- Mantive o backend como fonte principal do contrato da API.
- Centralizei as rotas base no `api.ts` usando a constante `ROUTES`. Isso deixa as chamadas mais fáceis de manter.
- Corrigi o cálculo do resumo financeiro no backend, porque a regra de saldo pertence à camada de serviço e não ao frontend. Assim, qualquer tela ou cliente que consuma a API recebe os valores corretos.
- Para a lista de últimas transações, criei uma função em `utils`, separando a regra de ordenação do JSX do dashboard. Isso deixa a tela mais simples e mantém a organização.
- Evitei mudanças grandes antes de corrigir os bugs principais, para não adicionar complexidade desnecessária no projeto.
