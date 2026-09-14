# Engineering notes

Ankit Sarmandal · Sydney, Australia · [linkedin.com/in/ankitsarmandal](https://www.linkedin.com/in/ankitsarmandal)

Twenty-two years in payment cards — issuing, merchant acquiring, scheme clearing and
settlement, AUSTRAC reporting — at Westpac, Commonwealth Bank, Citibank, NAB, FIS, Fiserv
and Australian Payments Plus. For the last six months I have also been building the systems
rather than only specifying them.

This repository is a **reading copy**, not a product. It holds write-ups of design decisions
from two systems I built, with the small pieces of code that make each decision concrete.
Neither system is here in full, and nothing in this repository runs.

## The two systems

### [GlassLeaf](./glassleaf) — a merchant knowledge graph and the apps over it
A DynamoDB single-table graph holding **9,000+ brands and 12,000+ outlets** — every café in NSW —
plus a few in Melbourne and Brisbane — and eight cuisine verticals — over a catalogue of **9,000+ food item, ingredient and
process names**. 21 Lambda functions across seven service families; two Flutter applications
from one codebase.

📄 **[Illustrated overview →](https://claude.ai/code/artifact/eb4aff22-81ef-4159-bd21-120ff9521c03)**

| Note | What it covers |
|---|---|
| [Identity keys](./glassleaf/01-identity-keys.md) | The slug function that was silently dropping real merchants, and the fix |
| [The graph engine](./glassleaf/02-graph-engine.md) | Edge-as-item keys, behaviour declared as data, a store-agnostic core |
| [The write path](./glassleaf/03-write-path.md) | Why no client ever writes a table |
| [The stream projector](./glassleaf/04-stream-projector.md) | Denormalisation that structurally cannot react to its own writes |

### [ResolveRT](./resolvert) — chat-native issue resolution
An MCP server over a ticket store, a schema-constrained agent chain, and a serverless
deployment that costs nothing at rest.

📄 **[Illustrated overview →](https://claude.ai/code/artifact/6fedbe6d-a225-4721-b714-71b564863c11)**

| Note | What it covers |
|---|---|
| [Tool design](./resolvert/01-mcp-tool-design.md) | A description is a selection mechanism, not documentation |
| [Structured output](./resolvert/02-structured-output.md) | Schema-constrained extraction and a retry that means something |
| [The deployment](./resolvert/03-serverless.md) | One function, one table, one pipeline that can say no |

## What is deliberately not here

No credentials, account identifiers, endpoints or data. No customer, merchant or catalogue
records. No data-acquisition pipelines — those are described by their discipline, never by
their method. Nothing is runnable end to end.

## Working method

Both systems were designed and built through **Claude Code**, using repository-level
instruction files that carry architecture and standing decisions between sessions, custom
agent skills that package multi-stage operations into repeatable commands, and a permission
allowlist governing what executes without approval.

---

© Ankit Sarmandal. All rights reserved. Published for reading; no licence to use, copy or
modify is granted.
