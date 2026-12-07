# CAInvas

A workbench for designing, generating and testing Claude tools and agents, first applied to
banking customer service. Formerly ToolMaker. Working prototype.

## Shape

| | |
|---|---|
| Harness | Claude Agent SDK, chat on the left, the open form on the right |
| Forges | Tool Forge (6 steps) and Agent Forge (14 sections); rules as data, each with a source |
| Kits | One contract per kind; the same tool runs on the Messages API, an MCP server or the Agent SDK |
| Proof | 192 tests passing; a 30-case held-out eval set for the first agent |

## Notes

1. **[Designing agents and tools by form](./01-agents-by-form.md)**: the person who knows the
   business owns the design, and the code is generated from it.
