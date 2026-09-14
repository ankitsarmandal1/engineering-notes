# One function, one table, ≈ US$0 a month

Serverless throughout, with no fixed instance billing while nobody is using it.

| Layer | Choice |
|---|---|
| Compute | One Lambda, Node 22, **arm64**, running the API and the static interface both |
| Edge | API Gateway HTTP API on a custom domain, ACM certificate |
| Store | DynamoDB, on-demand |
| Files | S3 with presigned URLs |
| Secrets | Parameter Store — never in the repository |
| Identity | Google sign-in; tokens verified server-side against the pool's published keys |

## A pipeline that can say no

Every push to the main branch runs a typecheck and an **MCP smoke test** before the function
code is updated.

Environment variables are **deliberately excluded** from the pipeline. Code ships
automatically; configuration changes go through a separate, deliberate path. The reason is
that a deploy which can silently change configuration is a deploy whose blast radius you
cannot predict from the diff — and the diff is the only thing anyone actually reviews.

## One contract, two backends

SQLite for local development and for the MCP server; DynamoDB when deployed; selected by one
environment variable. The domain rules are shared, so the backends cannot diverge on
behaviour — only on storage.

Where the DynamoDB store takes a shortcut appropriate to development scale, that shortcut is
**documented as one in the code**, so it is found deliberately later rather than discovered
under load.

## Degrading honestly

Lambda holds no long-lived connections, so the deployed front end detects the absence of a
live stream and falls back to polling. Local development keeps real server-sent events.
Neither pretends to be the other, and the front end does not spend its life reconnecting to
something that was never going to be there.

## Environments as a ladder

Development and production. A third is added when a real person exists to accept releases
into it — paying customers, or someone other than me signing off — and not before.

One environment is a subdomain, a function, a table, an API, an OAuth client and a set of
values. Same build artifact, different configuration; each environment's OAuth client locked
to its own origin.
