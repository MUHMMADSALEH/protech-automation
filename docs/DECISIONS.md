# Architecture decisions

## ADR-001: Cloud-first, no local setup

Use GitHub as source control and Cloudflare Pages, Workers, and D1 as the target hosting stack. No local Docker or n8n dependency is required.

## ADR-002: Approval before publication

Generated content remains a draft until a human explicitly approves it. No social publishing API is connected in the initial release.

## ADR-003: Provider-neutral generation

Keep research and generation behind future provider adapters. The initial repository contains no paid API key or hard dependency on a paid model.

## ADR-004: Public deployment is not automatically safe

A public dashboard with unauthenticated write endpoints is unacceptable. The prototype API must be protected by Cloudflare Access or application authentication before public write access is enabled.

## ADR-005: Edits invalidate approval

Changing content after approval resets the package to draft. Approval is tied to the exact content revision, not just the package ID.
