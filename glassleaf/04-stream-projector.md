# A projector that cannot react to its own writes

Each catalogue item carries denormalised facets — the cuisines, families and shelves it
belongs to — so that browsing by category, suburb, cuisine and open-or-closed state is an
indexed read rather than a traversal. That is the whole reason the apps stay fast at
twelve thousand outlets.

Denormalised data drifts. This is the component that does not let it.

## Trigger

A DynamoDB stream with old and new images, an event-source mapping batching **100 records
over a five-second window**, starting at the latest position. Facets stay in step with the
graph no matter which importer, tool or human wrote the edge.

## Loop-safe by construction

```
// Loop-safe: it writes ONLY the `facets` sub-attribute via UpdateItem, and
// IGNORES META#<item> MODIFY events (its own writes) — facets depend on EDGES,
// not on META changes — so it never re-triggers.
```

This is the part worth dwelling on. The usual way to stop a stream handler re-triggering
itself is a marker attribute, or a version check, or an allowlist of fields — all of which are
guards that can be got wrong, and all of which fail quietly when they are.

Here the handler derives facets **from edges only**. Its own writes land on entity rows. It
does not need to recognise its own writes and skip them; it cannot see them. The property is
structural rather than defended.

## Minimal writes

It updates one sub-attribute, and only when the computed value actually differs from the
stored one. A projector that rewrites unchanged rows costs money and generates stream traffic
for nothing — and, worse, makes the stream useless as a record of what really changed.

It also **merges rather than replaces**: only the edge-derived facets are the projector's to
manage, and facets set by other processes are preserved.

## The kill switch

The event-source mapping is the off switch. Disable it and processing stops with every other
piece left in place — no code change, no redeploy, no half-applied state.

That was designed in from the start, because the first thing you want from a thing that
writes automatically is a way to stop it writing automatically.
