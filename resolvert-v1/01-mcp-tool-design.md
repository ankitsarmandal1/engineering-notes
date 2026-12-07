# A description is a selection mechanism, not documentation

The MCP server exposes fourteen tools over the ticket store. Writing them taught me that the
hard part of a tool is not what it does.

An agent with fourteen tools does not read your documentation and then decide. It decides
*from* the description, in the same pass. So the description is not reference material sitting
next to the decision — it **is** the decision surface.

## The difference

**Documents the function**

> "Updates the status field of a ticket."

Accurate, and useless at the moment of choosing. It describes what will have happened after
the model has already picked this tool over the other thirteen.

**Drives the choice**

> When to reach for it — what conditions make this the right call.
> What to use instead when those conditions do not hold.
> What the tool will refuse to do.

Selection then rides on the contract rather than on orchestration code. You stop writing
routing logic in the harness, because the tools route themselves.

## Build the tool surface first

The MCP server was built **before any agent**. Connecting it to an MCP client gives you a
working operator for free: the entire store becomes drivable by hand, in English — *"raise a
P2 for the VPN issue and put it on infra"* — before a single agent exists.

Two things fall out of that ordering. The tool surface gets exercised by a demanding user
(you) while it is still cheap to change. And when the agents arrive, they are the second
consumer of a proven interface rather than the first consumer of an unproven one.

## Structured errors, always

Every write is idempotent where it can be, and returns a **structured error** where it can't.
An agent has to be able to recover without a human reading a stack trace — which means the
error has to say what was wrong in a form the agent can act on, not merely that something was.
