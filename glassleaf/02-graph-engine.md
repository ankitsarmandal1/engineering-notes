# One engine, and behaviour that lives in tables

## Key design

Entities and their relationships share a partition. An entity is a `META#` row; every
relationship it has is an `EDGE#` row sitting beside it.

```
PK    <entity id>
SK    META#<label>                  the entity itself
SK    EDGE#<type>#<target>          one relationship, one row
GSI1  the same edge, read backwards
```

Two access patterns, deliberately only two:

- partition key with a sort-key prefix — *everything about this entity*
- the reverse index with its own prefix — *everything pointing at this entity*

Designing the access patterns before the features is what keeps a full-table scan off every
merchant and customer path. At this scale a scan is not a slow query; it is an outage with a
bill attached.

## One place edges are written

Three services had each grown their own edge handling. They now share a single engine — which
is the only place an invariant about edges can actually be enforced, because it is the only
place edges exist.

## Behaviour is data, not branches

Whether an edge type is symmetric, and which writer is permitted to create it, are declared
in tables the engine reads:

```js
// Symmetric edges store a second (reverse) row; everything else is one
// directed row plus the reverse index.
const SYMMETRIC_RULES = [{ type: "unrelated" }, { type: "complement" }, { type: "substitute" }];

// Reserved single-writer edge types. The engine asserts the writer's source
// label is allowed — a cheap invariant guard.
const RESERVED_WRITER = {
  item:                "custom_item",
  sold_at_outlet:      "custom_item",
  sold_at_franchise:   "custom_item",
  in_franchise:        "outlet",
};
```

There is no `if (type === …)` anywhere in the logic. Adding a relationship type is a data
change, not a deployment — which matters because the model is still moving, and a schema that
needs a release to grow is a schema that stops growing.

## Store-agnostic, and async by default

Every function takes a `store` and awaits it, so the same logic runs over DynamoDB in
production and an in-memory store under test. The store interface is six functions:

```
put(item)   get(pk, sk)   del(pk, sk)
queryByPK(pk, skPrefix)          PK + begins_with(SK)
queryByGSI1(gpk, gskPrefix)      the reverse index
```

The graph's rules are therefore unit-testable without touching AWS, and the test suite runs
in milliseconds rather than requiring a table to exist.

## Where the rules themselves live

The tables that govern naming and vocabulary are written by exactly one function, which
contains **no knowledge of any domain role**. It knows how to read rules and refuse what they
forbid. Adding a role is a rules write, never a deploy.

Those rules are versioned as rows rather than as objects in a bucket, for a reason worth
stating plainly: a version identifier on an object is a receipt you cannot read. With rows,
every version of a rule can be listed with a query and compared.

An earlier build cached the rules at cold start. A rules edit then took effect whenever
containers happened to recycle — some invocations enforcing the new rules, some the old, and
no way to tell which had done what. In a system whose premise is that the rules are
authoritative, that is the wrong failure mode. The rules are now re-read on every invocation:
one small read buys exactness.
