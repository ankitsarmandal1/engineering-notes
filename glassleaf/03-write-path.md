# No client ever writes a table

A merchant editing their own menu is an authenticated request, not a database write.

```
merchant app ──▶ capture ──▶ S3 inbox ──▶ apply ──▶ tables
                    │                        │
              verifies ownership        re-verifies,
              stamps authorship         writes, returns receipt
```

## The front half

The capture function verifies that the caller **owns every target** in the request. The
identity row carries the brand and outlet references, stamped when that user was provisioned;
every operation's target must resolve to them. A merchant may touch their own estate and
nothing else.

Authorship is stamped **server-side from the verified caller**. A client cannot claim to be
another author, because the client never supplies the author.

The result is a single operations file dropped into an inbox, and a handoff to the back half.

## The back half

The apply function re-verifies, **fails closed**, writes, and returns a receipt. It does not
trust that the front half ran: the two halves are separate trust boundaries, and the second
one assumes nothing about the first.

## What the door refuses

Creating new entities, and writing shared vocabulary, belong to a separate curation lane and
are refused at this door regardless of who is asking. A merchant can fill in their own
business; a merchant cannot invent a new kind of thing for everyone else.

## Why two phases at all

A single authenticated write endpoint would have been less code. It would also have put the
verification and the write in one place, where a mistake in either takes the other with it.
Splitting them means the expensive check — *do you own this?* — happens before anything is
durable, and the durable write happens behind a second check that runs whether or not the
first one did.
