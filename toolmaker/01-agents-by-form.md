# Forged, not written: tools and agents designed by form

![Form on the right, Claude on the left, code generated from the form](./agents-by-form.png)

## AI can write the code. That stopped being the hard part.

For a business or product team, the question is whether it's the *right* code: the right
controls, the right handling when something fails, and a clear answer when a risk team asks
"who allowed this?"

The people who can answer that are rarely the people who write the code. A product manager
knows that a customer must be verified before their accounts are read, that a hardship
request must never be answered with a sales offer, and what the customer is told when the
core banking system is down. In most teams that knowledge crosses over in a meeting and is
lost in translation.

So in ToolMaker, tools and agents aren't written. They're forged from business decisions:

- What is this tool for, and where in the flow is it used?
- Can Claude call it, or only code that has already run its checks?
- What goes in, what comes out, what can go wrong, and what is the customer told when it does?
- Does it change anything that can't be undone, and if so, who confirms it first?
- What sensitive data does it see, what must it never pass on, and who approves changes to it?

The form asks those questions. Rules check the answers, each rule citing its source, and
nothing is generated until the errors are fixed.

## Where each question lives

| Question | In the form |
|---|---|
| What is it, and what is it for? | Kind, name and description (Tool Forge); name, job and owner (Agent Forge) |
| Where is it used? | Position in the flow: who hands it work, who it hands on to, what the caller does if it fails |
| Who can call it? | Each tool is marked as called by Claude or only by code. Ticking both raises a warning: Claude could call it directly and skip the checks |
| Can it be undone? | Read-only, destructive, idempotent. A destructive tool without a confirmation step raises a warning |
| What can go wrong? | Every outcome has a handling (continue, retry, stop or ask the customer), a retry limit and the message the customer reads |
| What is sensitive? | What it sees, what is never passed on, and which fields are safe to show the customer |

## The design is the form, not the code

Every kind of part has its own form, and each form is a template of what a correct part
must declare:

| Forge | Form | Writes |
|---|---|---|
| Tool Forge | 6 steps: kind and name, description, inputs, results and errors, behaviour, examples | one file per tool: a generated block, plus the hand-written `run()` below it |
| Agent Forge | 14 sections: name and job, position in the flow, inputs, output, tools, knowledge, judgement, outcomes and errors, sensitive data, model and limits, review, evaluation, change log | the agent's design card (`agent.md`) and the generated block of `agent.ts` |

Every question is about the business, not the code. The developer's part is the one thing
the form can't decide: the body of `run()`, which reaches the real system.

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

**What came next.** Using it showed that a long form is the wrong face for this, even when
the questions are right. So ToolMaker is now frozen as the reference, and its successor,
CAInvas, keeps the same spec, rules and generator but replaces the form with a drawing of the
part that you build box by box, each box with its own short conversation with Claude.

**Not yet proven.** The claim this note makes, that someone who knows the business but not
the code can reach a passing build, has not been tested with a real non-technical person.
That test is still to come, and it is what will prove the claim.

---

*From ToolMaker, a workbench for designing, generating and testing Claude tools and agents.
Its successor, CAInvas, shows the same design as a drawing you build box by box.*
