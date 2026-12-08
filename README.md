# Engineering notes

Ankit Sarmandal · AI Solutions Architect · Cards and Payments SME · Sydney, Australia · [linkedin.com/in/ankitsarmandal](https://www.linkedin.com/in/ankitsarmandal)

I have invested Twenty-five years in payment cards (issuing, merchant acquiring, scheme clearing and
settlement, AUSTRAC reporting) at Westpac, Commonwealth Bank, Citibank, NAB, FIS, Fiserv,
Visa and Australian Payments Plus. Since 2025 I have also been designing and building AI
systems, not only specifying them.

This repository is a **reading copy**, not a product. Each note takes one design decision
from a system I built, explains why it was made, and shows the small piece of code that makes
it concrete. No system is here in full, and nothing in this repository runs.

## By capability

| Capability | Note | From |
|---|---|---|
| A graph in a single DynamoDB table | [One engine, and behaviour that lives in tables](./glassleaf/02-graph-engine.md) | GlassLeaf |
| DynamoDB as the context store for AI | [The prompt is data](./resolvert/01-context-store.md) | ResolveRT |
| Tools and agents forged from business decisions, with controls built in | [Forged, not written](./toolmaker/01-agents-by-form.md) | ToolMaker |
| Identity keys that don't silently drop real records | [Identity keys](./glassleaf/01-identity-keys.md) | GlassLeaf |
| A write path no client can bypass | [The write path](./glassleaf/03-write-path.md) | GlassLeaf |
| Denormalisation that can't react to its own writes | [The stream projector](./glassleaf/04-stream-projector.md) | GlassLeaf |
| MCP tool descriptions written for selection | [Tool design](./resolvert-v1/01-mcp-tool-design.md) | ResolveRT v1 |
| Schema-constrained output with a retry that means something | [Structured output](./resolvert-v1/02-structured-output.md) | ResolveRT v1 |
| A serverless deployment that can say no | [The deployment](./resolvert-v1/03-serverless.md) | ResolveRT v1 |

## The systems

### [GlassLeaf](./glassleaf): a merchant knowledge graph and the apps over it
A DynamoDB single-table graph holding **9,000+ brands and 12,000+ outlets** (every café in
NSW, a few in Melbourne and Brisbane, and eight cuisine verticals) over a catalogue of
**9,000+ food item, ingredient and process names**. 21 Lambda functions across seven service
families; two Flutter applications from one codebase. In development.

### [ResolveRT](./resolvert): a bring-your-own-key AI harness
A person composes the whole prompt from parts they can see, name and switch off, and sees the
request before it is sent. Working prototype, live at [resolvert.tech](https://resolvert.tech).
The archived first version, a chat-native issue tracker, is in [resolvert-v1](./resolvert-v1).

### [ToolMaker](./toolmaker): tools and agents forged, not written
Forms that ask the business questions (what it's for, who may call it, what can go wrong,
what the customer is told), rules with sources, Claude as a co-designer under a switch the
person controls, and code generated from the design. Working prototype, frozen as the reference.

### CAInvas: the same design, drawn
ToolMaker's successor keeps its spec, rules and generator, and replaces the form with a
drawing of the part, built box by box. Working prototype; a note is to come.

## What is deliberately not here

No credentials, account identifiers, endpoints or data. No customer, merchant or catalogue
records. No data-acquisition pipelines: those are described by their discipline, never by
their method. Nothing is runnable end to end.

## Working method

These systems were designed and built through **Claude Code**, using repository-level
instruction files that carry architecture and standing decisions between sessions, custom
agent skills that package multi-stage operations into repeatable commands, and a permission
allowlist governing what executes without approval.

---

© Ankit Sarmandal. All rights reserved. Published for reading; no licence to use, copy or
modify is granted.
