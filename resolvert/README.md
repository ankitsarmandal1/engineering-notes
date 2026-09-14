# ResolveRT

Chat-native issue resolution: issues raised, itemised, assigned, tracked, commented and
resolved inside the conversation they came up in.

**[Illustrated overview →](https://claude.ai/code/artifact/6fedbe6d-a225-4721-b714-71b564863c11)**

## Shape

| | |
|---|---|
| Tool surface | MCP server, 14 tools, official Model Context Protocol SDK |
| Agents | Triage (schema-constrained extraction) → routing (assignment from a roster) |
| Compute | One arm64 Lambda behind an API Gateway HTTP API |
| Store | DynamoDB single-table deployed; SQLite locally — one contract, two backends |
| Cost | ≈ US$0/month at development scale |

## The thesis

**Every chat is a ticket.** There is no "create ticket" button — not in the interface, not in
the REST API, not on the MCP surface. A thread's first message mints an untriaged ticket; the
agent's job is to *fill one in*, never to create one.

That inverts the usual failure. Conventional trackers lose the issues nobody thought were
worth filing. Here the record exists from the first message, and triage is enrichment rather
than a gate.

## Notes

1. **[Tool design](./01-mcp-tool-design.md)** — a description is a selection mechanism.
2. **[Structured output](./02-structured-output.md)** — schema, and a retry that means something.
3. **[The deployment](./03-serverless.md)** — one function, one table, a pipeline that can say no.
