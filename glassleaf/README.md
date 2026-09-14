# GlassLeaf

A merchant knowledge graph for the Sydney eating-out market, and the two applications that
read it — one for diners, one for merchants.

**[Illustrated overview →](https://claude.ai/code/artifact/eb4aff22-81ef-4159-bd21-120ff9521c03)**

## Shape

| | |
|---|---|
| Store | DynamoDB, single table, adjacency-list graph |
| Compute | 21 Lambda functions, seven service families, Node 20, ap-southeast-2 |
| Identity | Cognito Hosted UI, OAuth authorisation-code + PKCE, tokens in memory only |
| Apps | Flutter monorepo — two store applications, one codebase, one config flag |
| Scale | 9,000+ brands · 12,000+ outlets · 9,000+ catalogue names |

## The four decisions worth reading about

1. **[Identity keys](./01-identity-keys.md)** — a key is an identity, not a display.
2. **[The graph engine](./02-graph-engine.md)** — one engine; behaviour lives in tables.
3. **[The write path](./03-write-path.md)** — a two-phase door; no client writes a table.
4. **[The stream projector](./04-stream-projector.md)** — loop-safe by construction.

## Two principles that shaped everything else

**Infrastructure exists only if the deployment script creates it.** Anything created by hand
is folded back into the script the same day, so an audit is a diff rather than an
investigation.

**Facts the system depends on are declared where they can be looked at** — a table, a policy
row — never left to live only inside code. A fact that lives only in code is one a
conversation can change without anybody noticing.
