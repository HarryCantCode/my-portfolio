---
name: secrets-config-management
description: >-
  Manages environment configuration, secret storage, key rotation, encryption at rest
  for sensitive database columns, and incident response for leaked credentials.
  Activate when adding config variables, storing tokens/secrets, or auditing repos.
---

# Secrets & Config Management

## Purpose
Keep credentials, signing keys, and sensitive customer data completely out of source control, logs, and plaintext storage while ensuring smooth, documented configuration across local, staging, and production environments.

## When to Use
- Adding any new API key, database credential, encryption key, or feature config variable.
- Storing sensitive fields in the database (TOTP 2FA secrets, OAuth refresh tokens, webhook secrets, sensitive PII).
- Setting up `.env.example`, CI secret stores, or secret managers (Vault, AWS Secrets Manager, GCP Secret Manager).
- Responding to an accidentally committed secret or rotating compromised keys.

## Inputs / Prerequisites
- Target environments (local, CI, staging, production) and deployment secret store.
- Data classification of stored fields (public, internal, confidential, secret).

## Procedure
1. **Separate config from code (12-Factor).** Load all environment-specific settings and credentials from environment variables or a secret manager — never hardcode secrets, URLs, or credentials in source files.
2. **Document every variable in `.env.example` with safe placeholder values.** Keep keys synchronized without ever putting real tokens or production passwords in `.env.example`.
3. **Exclude secret files in `.gitignore`.** Ensure `.env`, `.env.*` (except `.env.example`), `*.pem`, `*.key`, and credential JSONs are ignored and never committed.
4. **Encrypt sensitive database columns at rest.** Application-level encryption must protect TOTP secrets, third-party OAuth tokens, API keys, and sensitive PII using authenticated encryption (AES-256-GCM / framework `encrypted` cast) with keys stored outside the database.
5. **Hash passwords and API tokens one-way.** Passwords use Argon2id/bcrypt; bearer API keys use SHA-256/HMAC with only a short prefix shown to users after creation.
6. **Support zero-downtime key rotation.** Plan how signing keys, encryption keys, and API tokens rotate without breaking active users (dual-key verification window or key IDs).
7. **Respond immediately to any leaked secret:**
   - **Assume compromise the moment it touches a commit or log** — rotate/revoke the secret at the provider *first*.
   - Scrub from git history (`git filter-repo` / BFG) if pushed, force-push coordinated with the team, and audit access logs for abuse.
   - Add pre-commit / CI secret scanning (`gitleaks`, `trufflehog`) to block recurrence.

## Checklist
- [ ] Zero real credentials, API keys, private keys, or `.env` files are tracked in Git.
- [ ] Every new environment variable is added to `.env.example` with a safe dummy/default value and description.
- [ ] Sensitive DB columns (2FA secrets, third-party tokens, webhook secrets) are encrypted at rest.
- [ ] Logs, error pages, and client bundles expose zero secret values or encryption keys.
- [ ] Production secrets are stored in a dedicated secret manager or encrypted CI/CD variables with least-privilege access.
- [ ] Secret scanning (`gitleaks` or equivalent) runs in CI or pre-commit.
- [ ] The work meets the [Definition of Done](../../_shared/definition-of-done.md).

## Do / Don't
| Do | Don't |
|---|---|
| Store secrets in env vars / Vault / Secret Manager | Hardcode keys or fallback production passwords in code |
| Encrypt 2FA secrets and OAuth tokens at rest in DB | Store TOTP seeds or third-party tokens as plaintext `VARCHAR` |
| Commit `.env.example` with empty/placeholder values | Commit `.env` or backup SQL dumps containing credentials |
| Rotate compromised keys immediately at the provider | Only delete the secret in a new commit and leave the key active |
| Use separate keys/credentials per environment | Reuse production DB passwords or JWT keys in dev/staging |

## Examples

**Example (Laravel/PHP) — Encrypted column casts + safe config access:**
```php
// config/services.php — read via config(), never env() directly in app code (breaks config cache)
return [
    'payments' => [
        'secret' => env('PAYMENTS_API_SECRET'),
        'webhook_secret' => env('PAYMENTS_WEBHOOK_SECRET'),
    ],
];

// Model: encrypt TOTP & external tokens at rest
protected function casts(): array
{
    return [
        'two_factor_secret' => 'encrypted',
        'oauth_refresh_token' => 'encrypted',
        'password' => 'hashed',
    ];
}
```

**Example (Node.js) — Fail-fast env schema validation + AES-256-GCM helper:**
```ts
import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  DATABASE_URL: z.string().min(1),
  ENCRYPTION_KEY_HEX: z.string().length(64), // 32 bytes hex-encoded
});

export const env = EnvSchema.parse(process.env); // Fails fast at boot if misconfigured
```

## Anti-Patterns & Red Flags
- **Committing Secrets "Temporarily":** pushing a test key to GitHub intending to remove it in the next commit (bots scrape public repos in seconds).
- **`NEXT_PUBLIC_` / `VITE_` Prefix on Private Secrets:** bundling backend API keys into frontend JavaScript.
- **Reading `env()` Scattered Everywhere:** instead of a single validated config module, causing silent `null` values when config is cached.
- **Plaintext 2FA Seeds or Webhook Secrets in DB:** a read-only SQL dump compromise becomes a full account takeover.

## Related Skills
- [Authentication](../authentication/SKILL.md)
- [Secure Coding (OWASP)](../secure-coding-owasp/SKILL.md)
- [Environments & Deployment](../../devops/environments-deployment/SKILL.md)
- [Backup & Recovery](../../database/backup-recovery/SKILL.md)
- [Git Workflow](../../devops/git-workflow/SKILL.md)
- [Definition of Done](../../_shared/definition-of-done.md)
