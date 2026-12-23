# Contributing to Magpie Context Folding

Thanks for helping improve Magpie Context Folding. 中文和英文贡献均欢迎，优先提交边界明确、可复现的小改动。

## Scope and workflow

- This repository covers reversible context folding, cache-aware cost guards and reproducible benchmarks. Search existing issues and PRs first; for substantial design changes, describe the intended behavior and trade-offs before writing a large patch.
- Fork or create a focused branch from the default branch. Keep one independent change per PR; explain the motivation, compatibility and failure cases.
- Read the README and the repository's existing development and CI guidance. Keep generated builds, local configuration, secrets and unrelated changes out of the patch.
- Add regression coverage where behavior changes. Reviewers need concrete evidence, not a claim that an AI agent or a test has validated everything. Human and AI-assisted contributions follow the same evidence standard.

## Build and test

Node.js >=22, Bun >=1.4.0, npm; Python 3.12 and uv for optional folding/Harbor fixtures.

`npm ci` then `npm run check` (typecheck, isolated Bun tests, TypeScript build).

For Python folding changes: `uv sync --project context-folding --frozen --extra javascript --python 3.12`, then `uv run --project context-folding --no-sync python -m unittest discover -s context-folding/tests -v`.

Include the context-size/token accounting contract, expected reversibility, local synthetic conversation fixture and observed metrics. Preserve upstream cache semantics. Avoid real conversation histories, tokens, paid benchmark calls, and speculative cost claims.

If a check requires hardware, a GUI, a network service or other unavailable prerequisites, report what was run and what remains unverified. Never fabricate results.

## Reports and pull requests

Use the issue and PR templates to provide a minimal reproduction, expected behavior, actual evidence and checks. Treat other contributors respectfully. Report security-sensitive vulnerabilities privately through the repository's GitHub private vulnerability reporting if enabled, or contact a maintainer privately before disclosure. Avoid posting private files, credentials or sensitive logs.

Contributions must be yours to submit and compatible with the existing MIT repository license. Preserve copyright and license notices. Maintainers retain review and release decisions.
