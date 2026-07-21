# Entrega - FinTrack

## Visão Geral

Documentação de entrega do Desafio Técnico - FinTrack.

## Como Rodar

### Subir o projeto

```bash
docker-compose up --build
```

Também é possível usar a versão mais nova do comando:

```bash
docker compose up --build
```

Para rodar em segundo plano:

```bash
docker compose up -d --build
```

### Acessos

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/q/swagger-ui`
- Health check: `http://localhost:8080/api/health`

### Banco de dados local

O PostgreSQL sobe junto com o Docker Compose e fica disponível na porta padrão `5432`, tanto dentro da rede Docker quanto para conexão pelo host, como no pgAdmin.

- Host: `localhost`
- Porta: `5432`
- Banco: `fintrack`
- Usuário: `fintrack`
- Senha: `fintrack123`

## Estrutura Básica do Projeto

```text
.
├── backend/       API em Quarkus com Java e Hibernate Panache
├── frontend/      Aplicação React servida por Nginx no Docker
├── init.sql       Script inicial do banco com estrutura e dados
├── docker-compose.yml
└── ENTREGA.md     Documentação da solução entregue
```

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

Para corrigir, criei uma função simples, em utils, que ordena as transações pela data mais recente e usa o `id` como desempate quando duas transações têm a mesma data. Depois usei essa função no dashboard, garantindo que de fato as últimas sejam listadas.

### 4. Datas exibidas com um dia a menos

Ao mostrar as datas na tela, o frontend usava `new Date(data).toLocaleDateString('pt-BR')`. Como a data vinha no formato `YYYY-MM-DD`, o JavaScript interpretava em UTC e acabava exibindo um dia antes no fuso local.

Corrigi criando uma função simples, no mesmo arquivo utils, para formatar a data manualmente, sem conversão de fuso horário.

### 5. Endpoint de filtro por período consultando errado

Debugando o mesmo problema, percebi que a API tem um endpoint de filtro por período. Nele, os parâmetros `dataInicio` e `dataFim` estavam invertidos na query.

Corrigi a ordem dos parâmetros para buscar corretamente transações entre a data inicial e a data final.

### 6. Cadastro de transação retornava erro 500

Ao cadastrar uma transação, a API retornava erro 500. Nos logs do backend, encontrei o erro dizendo que a sequence `transacao_seq` não existia.

O banco cria os IDs com `BIGSERIAL`, mas as entidades estavam usando o padrão do Panache, que esperava uma sequence própria. Corrigi as entidades `Transacao` e `Categoria` para usarem `GenerationType.IDENTITY`, alinhando o Java com o script do banco.

### 7. Exclusão de transação retornava erro 500

Durante a validação do cadastro, percebi que a exclusão também retornava erro 500.

O método de deletar não estava transacional. Adicionei `@Transactional` para permitir a remoção corretamente pelo Hibernate.

### 8. Exclusão de categoria com transações vinculadas

Ao excluir uma categoria usada por transações, o sistema deixava o banco barrar a operação e o frontend exibia uma mensagem genérica.

Corrigi para o backend validar antes da exclusão. Quando há transações vinculadas, a API retorna uma mensagem clara e a tela mostra essa mensagem ao usuário.

### 9. Dashboard não exibia erro ao falhar a consulta

Quando não conseguiam completar as consultas, as telas de transações e categorias exibiam um toast de erro, mas na mesma situação o dashboard apenas ficava sem dados. Adicionei um toast com a mensagem `erro ao carregador dados do dashboard`, dando consistências as telas.

## Features Implementadas

### 1. Endpoint de health check

Adicionei o endpoint `GET /api/health`, que retorna:

```json
{
  "status": "UP",
  "version": "1.0.0"
}
```

### 2. Agradecimentos

Adicionei "Agradecimentos Especiais a LenoxBrx banana" como comentário em index.html.

### 3. Paginação na listagem de transações

Adicionei uma paginação simples na tela de transações, mostrando 10 registros por página e botões para avançar ou voltar.

### 4. Configuração da base da API em variável de ambiente

Adicionei a variável de ambiente `VITE_API_BASE_URL` no frontend, que representa a base da API. Quando ela não é encontrada, o projeto continua usando `/api`.

### 5. Filtro integrado de transações

Integrei os filtros da tela de transações com o backend. Agora, a busca por período e categoria chama a API em vez de buscar todos os dados e filtrar apenas no frontend.

### 6. Responsividade geral

Adicionei responsividade na sidebar, que antes, ocupava toda a visualização em dispositivos menores. Agora, em telas menores, se ajusta para uma grade de 3 colunas superiores, mantendo um layout amigável em todas as telas. 

## Decisões Técnicas

- Mantive o backend como fonte principal do contrato da API.
- Centralizei as rotas base no `api.ts` usando a constante `ROUTES`. Isso deixa as chamadas mais fáceis de manter.
- Corrigi o cálculo do resumo financeiro no backend, porque a regra de saldo pertence à camada de serviço e não ao frontend. Assim, qualquer tela ou cliente que consuma a API recebe os valores corretos.
- Para a lista de últimas transações, criei uma função em `utils`, separando a regra de ordenação do JSX do dashboard. Isso deixa a tela mais simples e mantém a organização.
- Mantive o padrão do banco já existente para os IDs (`BIGSERIAL`) e ajustei o mapeamento das entidades para usar `GenerationType.IDENTITY`.
- Mantive o tratamento global de erros, mas passei a registrar erros internos no log e a respeitar status HTTP já gerados pela própria aplicação, para facilitar.
- Bloqueei a exclusão de categorias com transações vinculadas no backend, preservando o histórico financeiro.
- Mantive `/api` como valor padrão da API no frontend, para o Docker Compose continuar funcionando sem configuração extra.
- Centralizei o filtro combinado de transações no backend, para manter a regra consistente para qualquer cliente da API.
- Evitei mudanças grandes antes de corrigir os bugs principais, para não adicionar complexidade desnecessária no projeto.

## Conclusão

Foi um desafio muito interessante, decidi focar na caça aos bugs para manter o projeto pronto para produção, sem quebras de funcionamento. No total encontrei 9 bugs e adicionei 6 features, focando ao máximo atender os requisitos principais. Quanto aos diferenciais, consegui abordar alguns deles, como paginação na listagem de transações, uso de variáveis de ambiente, documentação da api. Quanto ao entendimento das stacks e estrutura, não tive problemas, foi bem tranquilo. O maior desafio foi o tempo, dado que recebi num sábado a noite, porém tive alguns compromissos no fim de semana que não me permitiram iniciar no domingo, então só consegui iniciar na segunda e estou entregando terça pela manhã. Se tivesse mais tempo, conseguiria adicionar mais diferenciais, como o cache de consultas frequentes, mais testes unitários no front e back, e o deploy na railway. Deixo esses pontos como melhorias futuras, junto com implementação de novas features, como mais opções de filtros de transações, paginação na api, etc, agregando valor à solução.
