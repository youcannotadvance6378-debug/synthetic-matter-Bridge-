# SMB Commander — Architecture

**Status:** Accepted implementation direction for the foundation branch; detailed protocol and privilege decisions remain open.

## 1. Product boundary

SMB Commander is an independent Windows desktop process. SMB remains the collaboration/chat server and source of truth for messages, task proposals, approvals, and task status. Commander is a local endpoint that may later receive narrowly scoped requests from SMB.

Do not merge Commander into the SMB server process. A crash, restart, or update of Commander must not take down the SMB chat.

## 2. Component model

```text
ChatGPT / Claude / Gemini / human
             |
             v
       SMB local server
       REST + SSE + SQLite
             |
      authenticated,
      scoped task request
             |
             v
       SMB Commander
       Windows desktop app
       - pairing / device identity
       - local policy enforcement
       - audit display
       - MCP adapter (future)
             |
       narrow capability layer
       - workspace metadata (future)
       - read-only file tools (future)
       - approved write tools (future)
       - isolated process runner (future)
             |
             v
       approved workspace(s)
```

The diagram is a target architecture, not a claim that these integrations exist today.

## 3. Technology choices

- Python 3.10+ for the Windows agent prototype, matching the user's existing Python/Tkinter work.
- Tkinter for the first desktop shell to avoid a heavy GUI dependency.
- A future system-tray dependency may be evaluated separately; tray support is not in the current scaffold.
- MCP Python SDK may be evaluated for the adapter. Do not implement the protocol from memory; check the current official SDK and transport support first.
- SMB integration must use a documented SMB API contract. Commander must never access SMB's SQLite database directly.
- The initial local connection should be loopback-only. No remote relay is in scope for this milestone.

## 4. Process and privilege separation

A Python process boundary is not a security sandbox. Running Commander and OpenCode under the same Windows account does not prevent either from accessing the other's files.

Before enabling process execution, the team must select and test an OS-level boundary, such as a dedicated standard Windows account with carefully configured ACLs or a disposable VM. The executor must not be able to modify SMB's database, credentials, audit records, or approval state.

## 5. Capability progression

| Milestone | Capabilities | Status |
|---|---|---|
| C0 | Repository scaffold, desktop shell, tests, docs | In progress |
| C1 | Tray lifecycle, settings, clean shutdown | Planned |
| C2 | Pairing and authenticated SMB connection | Planned |
| C3 | Workspace registration, read-only metadata/list/read | Planned |
| C4 | MCP adapter and tool schema validation | Planned |
| C5 | Explicitly approved file writes | Planned |
| C6 | Isolated process execution / OpenCode adapter | Blocked on OS isolation review |
| C7 | Packaging, signing strategy, update and recovery | Planned |

Each milestone needs tests and a documented acceptance checklist before it is marked complete.

## 6. Failure behavior

- Commander unavailable: SMB chat continues to work.
- SMB unavailable: Commander displays disconnected state and does not queue privileged work for later automatic execution.
- Invalid/revoked token: fail closed; no fallback unauthenticated mode.
- Crash/restart: no automatic replay of a task whose execution status is uncertain.
- Cancellation: future long-running work must have a bounded timeout and a real cancellation mechanism.
- Duplicate request: use idempotency identifiers; never execute a duplicate side effect.

## 7. Explicit non-goals for C0

- No command shell.
- No arbitrary process creation.
- No file modification or deletion.
- No broad home-directory scanning.
- No automatic access to browser cookies, sessions, or credentials.
- No public endpoint, tunnel, LAN binding, or router configuration.
- No automatic model/API calls.
- No direct ChatGPT/Claude/Gemini web-session automation.
