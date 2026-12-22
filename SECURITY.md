# Security Notes

Synthetic Matter Bridge is intended to connect a public web client to a local development environment. That boundary must be treated as security-sensitive.

## Trust boundaries

- The public GitHub repository and GitHub Pages client are public.
- Chat messages and agent-generated task proposals are untrusted data.
- The local bridge and local project files are private.
- OpenCode actions can affect the user's PC and require controlled authorization.

## Mandatory safeguards

1. Bind the local server to 127.0.0.1 by default. Do not expose it on the LAN or internet unless the user explicitly requests and approves a reviewed design.
2. Do not embed API keys, pairing secrets, passwords, or local paths containing personal information in frontend assets or committed files.
3. Do not execute message text as a command. Use structured, validated operations and a narrow task allowlist.
4. Configure explicit workspace roots. Reject path traversal, absolute paths outside approved roots, and symlink escapes.
5. Start with read-only access. Require explicit approval before writes.
6. Require human approval for deletion, overwrites, installations, arbitrary shell commands, Git pushes, deployments, firewall changes, tunnels, and network exposure.
7. Validate request origins and configure CORS narrowly. Evaluate browser Private Network Access requirements for HTTPS-to-localhost requests.
8. Authenticate the browser client to the local bridge using a secret that is generated and stored locally, not in the public repository.
9. Apply request-size limits, rate limits, timeouts, and cancellation.
10. Record task creation, approval, execution, and outcome. Avoid storing credentials or unnecessary sensitive file contents in logs.
11. Do not upload local project files or chat history to GitHub, MEGA, MediaFire, or another service without the user's explicit direction.
12. Keep backups separate from the public repository and document how to restore them.

## Safe defaults

- Localhost only.
- No remote tunnel.
- No shell execution.
- No filesystem writes.
- No public conversation history.
- No automatic model API calls.

Any change to these defaults requires a clear explanation and explicit user approval.

## Decisions for Phase 2

- The bridge serves the UI; require the exact `Host` and reject foreign `Origin` values.
- The user sets each device's scope (`read` or `write`) when generating a pairing code. Tokens are stored only as hashes and never go in URLs.
- Automatic Gemini replies (companion client) are opt-in; at most 4 consecutive `auto` messages are accepted.
- Message source is declared by the client and is not verified.
- Backups remove the device table and are compacted. They are **not encrypted**: encrypt them before copying them off the PC.
- Before any execution, the executor must run under a separate Windows account or VM, unable to read or write bridge data.
- Residual risk: processes already running under the same Windows user can reach the bridge's data. Do not put secrets in the chat.
- If the bridge is stopped, another program could take port 8787. Start the bridge before opening the page.
