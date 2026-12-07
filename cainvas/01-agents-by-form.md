# Designing agents and tools by form

![Form on the right, Claude on the left, code generated from the form](./agents-by-form.png)

## The problem

The people who know what an agent should do are rarely the people who can build one. A
product manager knows that a customer must be verified before their accounts are read, that
a hardship request must never be answered with a sales offer, and what the customer should
be told when the core banking system is down. A developer knows how to write a tool schema.
In most teams that knowledge crosses over in a meeting and is lost in the translation.

CAInvas (formerly ToolMaker) moves the design into a form that the person who knows the
business can fill in, with Claude beside it, and generates the code from the form.

## The design is the form, not the code

Every kind of part has its own form, and each form is a template of what a correct part
must declare:

| Forge | Form | Writes |
|---|---|---|
| Tool Forge | 6 steps: kind and name, description, inputs, results and errors, behaviour, examples | one file per tool: a generated block, plus the hand-written `run()` below it |
| Agent Forge | 14 sections: name and job, position in the flow, inputs, output, tools, knowledge, judgement, outcomes and errors, sensitive data, model and limits, review, evaluation, change log | the agent's design card (`agent.md`) and the generated block of `agent.ts` |

The questions are about the business, not the code: what the agent is for, what it receives
and from whom, what it must never decide on a guess, what is sensitive, what happens when
something fails, and what the customer is told. Errors are declared with a handling
(continue, retry, stop or ask the customer), a retry limit and the message the customer
reads, in the customer's voice.

## Rules are data, with sources

Each forge checks the form on every edit: about 47 rules in Tool Forge and 35 in Agent
Forge, each an error, a warning or a tip, and **each cites its source**. For tools that is
mostly Anthropic's guidance on defining tools and structured outputs; for agents, the
agent template's own rules, such as "one agent, one job" and "policy is looked up, never copied".

```ts
type Finding = { step: Step; level: Level; field?: string; message: string; source: string };
```

Errors block saving. A part cannot be generated while the form is wrong, so the review
happens before there is any code to review.

## Claude helps, but the person decides

The workbench puts a chat with Claude on the left and the open form on the right. Every
message to Claude carries the form (in full the first time, then only what changed) and its
rule findings, so Claude talks about the design actually on screen, not one it remembers.

Claude changes the form only through one tool, `propose_form_change`, and a switch on the
form decides what that tool may do:

| Switch | What a proposal does |
|---|---|
| Off | refused |
| Ask (the default, restored on every reload) | arrives as Accept or Skip |
| On | applied directly, with Undo |

Removals always ask. Claude in the workbench has no shell, writes only inside the project's
deliverables folder, and can change a design only through the form. So the person who owns
the design stays its owner, even when Claude does most of the typing.

## Generated and hand-written code never mix

A generated file has a marked block at the top, which holds the design card and the spec
and is never edited by hand. The hand-written part sits below it, such as a tool's `run()`
or an agent's prompt, and survives every regeneration. Changing the form changes the
generated block; nobody's code is overwritten.

Every part runs on a shared kit, so it has the same contract wherever it runs. A tool returns
one outcome shape with its handling, and an agent returns one envelope. Adapters give the
same tool to the Messages API, an MCP server or the Agent SDK.

## Proof, before anyone calls it done

- Every tool gets the kit's conformance test, plus its own tests.
- Every agent gets a schema for its output and a held-out eval set; the first agent,
  `agent_decompose_customer_message`, has 30 cases, scored by a judge.
- Across the forges, the workbench and the kits, 192 tests pass.

## Where it stands

**Working prototype.** Tool Forge, Agent Forge, the workbench, the rules, the switch, the
generators and the kits are built and tested. They have produced banking customer-service
parts: three tools that verify a customer and read their profile, its open issues and their accounts, and an agent
that breaks a customer's message into what they're asking for.

**Designed, not yet built.** The next stage is a chat request ("I need a tool that looks up
a payee") that opens a blank form, with Claude interviewing from the form's own fields in
plain words. After that come forges for MCP servers and hooks, and a generated README for
every part. The final step is to put a non-technical person in front of it and measure
whether they reach a passing build without touching the code. That test is what will prove
the claim this note makes.

---

*From CAInvas, a workbench for designing, generating and testing Claude tools and agents.*
