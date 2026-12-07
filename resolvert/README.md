# ResolveRT

A bring-your-own-key AI harness where a person composes the whole prompt and sees it before
it is sent. Working prototype, live at [resolvert.tech](https://resolvert.tech).

This is the second version. The first, a chat-native issue tracker, is archived; its notes are
in [../resolvert-v1](../resolvert-v1).

## Shape

| | |
|---|---|
| Edge | CloudFront with WAF rate rules; every origin request signed (Origin Access Control) |
| Compute | One Lambda behind an IAM-auth Function URL, reachable only through CloudFront |
| Store | DynamoDB, on-demand; one partition per person |
| Keys | Provider keys encrypted with KMS, bound to the person and the provider |
| Models | Prompts sent to Claude today; keys and live model lists for seven providers |
| Deploy | One CloudFormation stack, from a script that refuses the wrong AWS account and stops on any failing test |

## Notes

1. **[The prompt is data](./01-context-store.md)**: DynamoDB as the context store; scope
   decides placement, and placement is a cost.
