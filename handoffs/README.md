# C&C Drywall website handoffs

[Lifecycle and status definitions](../AGENTS.md#handoff-lifecycle) · [CI checks](../AGENTS.md#continuous-integration)

Status describes the linked scope on `main`. Confirm deployment or store availability separately.

| Topic                                                           | Status      | Where to resume                                                                                                                      |
| --------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| [Pages and gallery](../README.md#architecture)                  | Implemented | Review [content](../src/content.json), regenerate the site and verify the affected routes.                                           |
| [Quote and trade inquiries](../README.md#cloudflare-pages-free) | Implemented | Test the prepared email and clipboard flow in both forms. Verify the actual deployment settings before assuming server delivery.     |
| [Site verification](../README.md#verify-changes)                | Implemented | Run the configuration, build and browser checks. Use the [deployment guide](../DEPLOYMENT.md) for any separately authorized rollout. |
