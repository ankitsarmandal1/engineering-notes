# ToolMaker

A workbench where tools and agents for Claude are forged from business decisions, not
written: what a part is for, where it is used, who may call it, what goes in and out, what
can go wrong and what the customer is told. First applied to banking customer service.
Working prototype, now frozen as the reference for its successor, CAInvas.

## Shape

| | |
|---|---|
| Harness | Claude Agent SDK, chat on the left, the open form on the right |
| Forges | Tool Forge (6 steps) and Agent Forge (14 sections); rules as data, each with a source |
| Kits | One contract per kind; the same tool runs on the Messages API, an MCP server or the Agent SDK |
| Proof | 192 tests passing; a 30-case held-out eval set for the first agent |

## Notes

1. **[Forged, not written](./01-agents-by-form.md)**: the person who knows the business owns
   the design, the rules decide when it may be generated, and the code follows from it.
