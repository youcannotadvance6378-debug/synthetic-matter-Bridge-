# SMB Commander — Security Model

## Threat model

Commander will eventually accept requests influenced by multiple AI agents and remote chat participants. Any message, attachment, proposed task, filename, tool argument, or generated code may be malicious, mistaken, or misleading.

The local Windows machine, SMB database, credentials, and user workspaces are protected assets.

## Mandatory rules

1. **Fail closed.** Unknown operation, invalid schema, missing authorization, expired token, or policy error means deny.
2. **No chat-to-shell.** Never concatenate chat text into PowerShell, CMD, bash, or another shell.
3. **Structured capabilities.** Expose narrow typed operations, not a general-purpose command endpoint.
4. **Workspace allowlist.** Canonicalize paths; reject traversal, alternate data stream tricks where applicable, and symlink/reparse-point escapes. Re-check immediately before access to reduce TOCTOU risk.
5. **Read-only first.** File writes are a later milestone and require per-operation approval.
6. **Separate approval authority.** Agents may propose tasks but cannot approve their own tasks or manufacture approval tokens.
7. **Least privilege.** Do not run elevated. A subprocess alone is not a sandbox.
8. **Credential hygiene.** Device tokens must be random, scoped, revocable, stored using Windows-protected storage where appropriate, and never logged or placed in URLs.
9. **Loopback only.** If a local HTTP endpoint is introduced, bind to 127.0.0.1, validate Host and Origin, authenticate every request, and protect against CSRF/DNS rebinding.
10. **Audit.** Record requester identity, operation, target, approval reference, timestamps, and result. Avoid recording secrets or unnecessary file contents.
11. **Boundaries.** SMB Commander must not read/write SMB's SQLite database or alter its approval records.
12. **Safe shutdown.** Stop accepting requests, cancel supported work, close child processes, and clear transient credentials.
13. **No silent network exposure.** No LAN bind, public tunnel, router port, or hosted relay without a separate design review and explicit approval.
14. **No antivirus bypass.** Do not instruct the user to disable Avast, add exclusions, or run an unverified binary.

## Approval matrix (target policy)

| Operation | Default |
|---|---|
| Display app status | Allowed |
| Register a workspace path | Human action |
| List workspace metadata | Future read-only permission |
| Read file contents | Future explicit read permission |
| Create/edit/overwrite file | Denied until C5 and per-operation approval |
| Delete/move files | Denied by default; separate approval |
| Start arbitrary process / shell | Denied until C6 isolation review |
| Install dependencies or software | Human approval |
| Git push, publish, deploy | Human approval |
| Firewall, tunnel, router, admin changes | Out of scope without a separate approval |

## Security gates

- C2: authentication, token revocation, origin/host tests.
- C3: path traversal, symlink/reparse point, Unicode, case normalization, and race-condition tests.
- C5: diff preview, target display, overwrite confirmation, backup/rollback.
- C6: demonstrate OS-level isolation and inability to reach SMB secrets/database.
- C7: reproducible build, dependency audit, artifact hash, signing and update policy.
