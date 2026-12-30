# Shared code style

Recorded the agreed [client and server conventions](../code-style.md) and linked
them from [AGENTS.md](../../AGENTS.md). This establishes a shared review baseline
before feature work. No product requirement or runtime behavior changed.

Checked the workspace scripts, TypeScript settings, client Oxlint configuration
and representative source files. Client lint exited successfully with eight
existing warnings. Server lint is unavailable. Both must be warning-free before
feature merges, following a separate tooling and cleanup task.

Skipped builds and application testing because only Markdown changed.
