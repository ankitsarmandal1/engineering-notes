# Schema, and a retry that means something

## The chain

```
thread ──▶ triage agent ──▶ routing agent ──▶ MCP server
  │             │                                  │
mints an    fills it to                      14 tools over
untriaged   the schema                        the store
ticket          │
                └── fails validation → retry
```

## Constrained, not requested

The triage agent's output is **constrained by schema** rather than asked for in prose. The
difference is not stylistic. Asking a model for JSON gets you JSON almost always, and the
"almost" is where production incidents live. A schema-constrained call moves the guarantee
from the prompt into the contract.

The ticket shape is small and closed on purpose:

| Field | Values |
|---|---|
| category | `incident` · `request` · `question` · `change` |
| priority | `P1` … `P4` |
| status | `open` · `in_progress` · `waiting` · `resolved` · `closed` |

Closed enumerations are what make the output checkable at all. A free-text `priority` cannot
fail validation, which means it also cannot be trusted.

## A retry that means something

Failing validation returns the attempt for another pass, rather than writing it and cleaning
up later. The distinction matters: a validation-retry loop keeps bad records out of the store
entirely, where a write-then-reconcile approach makes every downstream reader responsible for
tolerating records that should never have existed.

## Rules in one place

Transitions, the roster, and the one-ticket-per-thread rule live in a **shared domain module**,
not in either storage backend. SQLite locally and DynamoDB deployed read the same rules, so the
two cannot drift into disagreeing about what a valid transition is.

That is the same instinct as the graph engine in the other system: the invariant belongs in the
one place that both paths must pass through, not duplicated into each path and kept in step by
discipline.
