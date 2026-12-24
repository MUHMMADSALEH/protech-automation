# ProTech Automation

Cloud-first, approval-gated content operations for a faceless technology media brand.

## Goals
- Zero-cost-first implementation; no paid API dependency without explicit approval.
- Cloud-hosted development and deployment; no local Docker or terminal setup.
- Weekly workflow: one long-form YouTube package, three Shorts, and LinkedIn companion content.
- Human approval before external publishing.
- Auditable sources, editorial checks, and workflow history.

## Initial architecture
- GitHub: source control.
- Cloudflare Pages: dashboard hosting.
- Cloudflare Workers: API and scheduled orchestration.
- Cloudflare D1: content, approval, and audit records.
- Cloudflare R2: optional media storage, subject to account limits.

Verify current provider quotas, social API access, free-tier limits, and monetization eligibility before activation. Store secrets only in provider secret bindings; never commit credentials.

## Editorial workflow
1. Collect topic ideas and sources.
2. Build a source-linked research brief.
3. Draft one long-form script, three Shorts, and a LinkedIn post.
4. Run factual-risk, originality, platform-policy, and quality checks.
5. Present the package for human approval.
6. Prepare publishing only after approval; edits invalidate prior approval.
7. Record publication URLs and analytics when integrations are available.

## Brand
- Audience: India and international, including the United States.
- Language: English.
- Topics: AI engineering, backend systems, developer productivity, and practical automation.
- Voice: technically grounded, practical, specific, and skeptical of hype.

Explicit owner approval is required before connecting paid providers, granting new OAuth scopes, connecting social accounts, enabling automatic publishing, incurring charges, or publishing high-impact claims.
