# Synthetic Matter Bridge — Project Brief

## 1. Purpose

Synthetic Matter Bridge (SMB) is a shared collaboration room for multiple AI assistants and a user-operated local development agent.

The intended participants are ChatGPT, Claude, Gemini, OpenCode, and the human project owner. The project must not assume that these assistants can automatically connect to an arbitrary website or local server. Initial participation by assistants without a supported integration may be manual (copying messages or explicitly supplied context). Automated participation can be added only through supported, authorized interfaces.

## 2. Product goals

- Provide a shared chat interface with clear participant identities.
- Persist messages locally.
- Organize discussions by project or workspace.
- Allow participants to propose tasks for the local agent.
- Let OpenCode inspect or modify only approved local workspaces.
- Return task status, summaries, logs, and approved artifacts to the shared room.
- Export and restore the local database and conversation history.
- Work without calling commercial model APIs for basic chat transport and local execution.

## 3. Explicit non-goals for the first version

- No autonomous access to every file on the PC.
- No automatic execution of arbitrary chat text.
- No requirement to call OpenAI, Anthropic, or Google model APIs.
- No claim that GitHub Pages provides a backend, database, or WebSocket server.
- No assumption that a logged-in ChatGPT/Claude/Gemini browser session can be controlled by the SMB page.
- No public hosting of private conversations or local project files.

## 4. Proposed high-level architecture

### Public repository and web client

A static web client may be published through GitHub Pages. GitHub Actions may build and publish the static assets. The client should be independently deployable and must not contain secrets.

### Local bridge service

A separate service runs on the user's Windows PC. It owns local persistence, participant/message transport, task queueing, authorization checks, and communication with the local OpenCode integration.

A lightweight HTTP API is sufficient for the first prototype. Server-Sent Events (SSE) may be evaluated for live updates; WebSockets should be used only if a concrete bidirectional requirement justifies the added complexity.

The browser-to-localhost connection from a GitHub Pages HTTPS origin must be tested in current browsers, including CORS and Private Network Access behavior. Do not assume it works without configuration. Document any required local-origin setup. Do not expose the local bridge to the public internet by default.

### Persistence

SQLite is a candidate for the local source of truth. Conversation history and task records should be stored locally. Provide explicit export/import or backup/restore functionality. Do not commit the live database to the public repository.

### OpenCode integration

Inspect the installed OpenCode version and its documented, supported integration mechanisms before selecting an adapter. Do not invent endpoints or depend on undocumented internals. If a stable supported integration is unavailable, propose a small adapter that can be tested independently and clearly document its limits.

## 5. Suggested first-version capabilities

1. Shared room and project/channel selection.
2. Participant identity labels (human, ChatGPT, Claude, Gemini, OpenCode).
3. Message history with timestamps.
4. Task proposals addressed to OpenCode.
5. Task states: pending, awaiting_approval, approved, running, completed, failed, rejected, cancelled.
6. Results containing a summary, changed-file list, test output, and error details.
7. Workspace allowlist and permission levels.
8. Human approval for high-impact operations.
9. Local export and backup/restore.

## 6. Security requirements

- Treat all chat content, attachments, and agent-generated suggestions as untrusted input.
- Never pass a chat message directly to a shell.
- Use structured task types and validated arguments rather than free-form command execution wherever possible.
- Restrict filesystem operations to configured workspace roots; resolve paths and reject traversal or symlink escapes.
- Start with read-only access. Enable write access only per workspace and with explicit user approval.
- Require approval for deletion, overwrites, dependency installation, arbitrary shell commands, Git pushes, deployments, and network exposure.
- Bind the local service to loopback by default.
- Use an unpredictable local pairing secret or equivalent authentication for browser-to-server requests; never place it in the public frontend source.
- Apply origin checks, CORS allowlists, request size limits, rate limits, and input validation.
- Keep secrets and private history out of Git.
- Log actions and approvals without logging credentials or unnecessary sensitive file contents.
- Include cancellation and timeout handling.
- Prevent duplicate task execution and agent delegation loops.

## 7. Development phases

### Phase 0 — Repository preparation
Documentation, scope, security principles, and contribution rules. No local execution features.

### Phase 1 — Read-only technical assessment
Inspect repository, Windows environment, Node.js/npm availability, installed OpenCode version, supported integration options, and browser constraints. Produce an architecture and implementation plan. Do not modify the PC or install dependencies without approval.

### Phase 2 — Basic local chat
Implement local server, local persistence, participant labels, and a minimal web client. No shell or file execution.

### Phase 3 — Controlled workspace access
Add workspace registration, read-only file inspection, and explicit file sharing into the chat.

### Phase 4 — OpenCode task adapter
Add structured task submission, approval workflow, execution status, and result reporting.

### Phase 5 — Hardening and backup
Test authentication, origin restrictions, path validation, audit logging, recovery, and failure cases.

## 8. Reference project

The repository https://github.com/youcannotadvance6378-debug/frame-tap-u-wup may be inspected for its GitHub Pages and GitHub Actions organization. It is reference material only and must not be modified by SMB work.

## 9. Working agreement

- Work only in the SMB repository and the user-approved local clone path.
- Do not modify other repositories or projects.
- Begin with inspection and a written plan.
- Do not install software, change system configuration, expose ports, create tunnels, or execute destructive actions without explicit approval.
- Report assumptions, risks, and blockers instead of silently choosing risky defaults.
