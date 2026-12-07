# The prompt is data: DynamoDB as the context store

![Context as rows, assembled per request](./context-store.png)

## The problem

A model has no memory between turns. Every request is assembled from whatever it is handed:
a system prompt, some attached material, the conversation so far, the new message. A chat
interface hides that behind a scrolling transcript, which implies a continuity that isn't
there. So nobody can see what the model was actually given, and nobody can remove the stale
decision from turn three that the model is still obeying in turn twelve.

The design decision in ResolveRT is to stop treating context as a by-product of the chat and
store it as data: every piece of a prompt is a row a person can see, name and switch off.

## One partition per person, four kinds of row

Everything that can go into a prompt lives in the person's own partition:

```
PK  user#<UserID>
SK  block#<id>              attached material: a rule, a spec, a file, a note
SK  thread#<id>             a conversation: its title and a written summary
SK  msg#<thread>#<id>       one turn of that conversation
SK  exclude#<thread>        what this conversation has switched off
```

One `Query` on the partition key returns everything the next request could contain. The
partition name is built in exactly one module, and the test suite fails the build if the
`user#` prefix appears anywhere else, so no code path can read or write another person's
context by building its own key.

Switching something off is stored too (`exclude#`). Striking a stale part is a decision,
and it should survive a reload like any other.

## Scope decides placement, and placement is a cost

Every attached block carries a scope, and the scope decides where it lands in the request:

| Scope | Lives for | Lands in | Cache effect |
|---|---|---|---|
| `user` | every conversation | the top of `system` | written once, read cheaply on every turn |
| `session` | one conversation | after it, still in `system` | cached within that conversation |
| `prompt` | the next message only, then it disarms itself | after the user's message, never in `system` | never invalidates the cache |

Prompt caching is a prefix match over tools, then system, then messages: change one byte and
everything after it is re-read at full price. So the order is fixed by the request, not by
taste:

```js
// Tools sit ahead of everything, because that is where they sit in the request.
const rank = (p) => (p.kind === "tool" ? -1 : (RANK[p.scope] ?? 9));
parts.sort((a, b) => rank(a) - rank(b));
```

Within a rank, parts keep the order they were given. Re-sorting a library alphabetically
would invalidate the cache and charge for the privilege.

## Each block remembers where it came from

Every block carries an `origin`, set when it's created and never edited. Once stored,
something a person typed and something an assistant decided to remember look identical. The
person should always be able to tell them apart, because they agreed to only one of them.

## Some things are deliberately not composable

- **The conversation goes whole, or not at all.** Striking one question but keeping its
  answer hands the model a reply to nothing, and the damage is invisible until the answers
  stop making sense. A long answer can lose a section; a turn can't lose its question. To
  carry part of a conversation forward, lift it into a note and start fresh. That's a
  deliberate act with a visible result.
- **A written summary replaces the history.** One line, such as "we are working through
  graph theory", does in thirty characters what carrying the conversation does in eleven
  thousand. It is written, not generated, so it says what the person means.
- **Off is a state, not an absence.** A switched-off block is still listed, so the control
  that turns it back on doesn't disappear with it.

## One assembler, three readers

The parts are the single source. Three readers take the same parts:

1. `toRequest` builds what the provider receives.
2. `describe` builds the panel a person reads: each part, its size and its switch.
3. `literal` renders the request verbatim, in the order the model reads it.

The third reader exists because a list of names and sizes is not the prompt. If the
assembled request reads as incoherent in the preview, it was incoherent. That's a finding,
and it belongs to the person composing it, before any money is spent.

## Why DynamoDB fits

- **Reads are by person, always.** Every access pattern starts from the partition, so the
  store never scans.
- **Rows are small and independent.** A block is capped at 100,000 characters, well inside
  DynamoDB's 400 KB item limit, and shares its row with nothing.
- **Deletion has an address.** A person's context is one partition, so erasing it is a
  sweep of known keys in a fixed order, not a search. A conversation's `exclude#` row goes
  with the conversation, because it belongs to nothing else.
- **It costs nothing at rest.** The tables are on-demand.

---

*From ResolveRT, a bring-your-own-key AI harness. Working prototype, live at
[resolvert.tech](https://resolvert.tech).*
