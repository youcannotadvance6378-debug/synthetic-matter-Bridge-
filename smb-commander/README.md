# SMB Commander

**Standalone Windows desktop companion for Synthetic Matter Bridge**

Status: **Foundation scaffold — not yet connected to SMB and not authorized to execute commands or modify files.**

SMB Commander is a separate Python desktop application intended to become the local, user-controlled agent for SMB. It is being developed as a subproject in this repository so all participating agents can review the same source and documentation. Its runtime remains independent from the SMB server and UI.

## Current milestone

This initial foundation establishes the project boundary, a minimal Tkinter shell, tests, and the handoff protocol. It deliberately has no filesystem browsing, shell execution, network listener, MCP server, background persistence, or automatic startup.

## Requirements

- Windows 10/11
- Python 3.10+
- Tkinter (normally included with the official Windows Python installer)

No third-party runtime dependencies are required for the initial shell.

## Run

From the repository root:

```powershell
py -3 smb-commander\main.py
```

Run tests:

```powershell
py -3 -m unittest discover -s smb-commander\tests -v
```

## Planned capabilities (not implemented)

1. Desktop lifecycle: minimize/restore and optional system-tray presence.
2. Local pairing with SMB using a revocable, device-scoped credential.
3. Read-only workspace registration and file metadata inspection.
4. MCP adapter with a deliberately narrow tool catalogue.
5. Explicitly approved writes and, only after OS-level isolation review, process execution.
6. Activity/audit panel and safe shutdown/revocation.

## Security defaults

- No network listener or outbound connection.
- No command execution.
- No filesystem read/write beyond the application's own source files.
- No administrator privileges.
- No secrets, tokens, or user-specific paths in source control.
- No remote tunnel, router port, or public endpoint.
- Chat text and agent suggestions are untrusted data, never executable instructions.

## Relationship to SMB

SMB Commander is a separate local client. It must not create a second chat database or bypass SMB's API. The eventual integration contract is documented in [docs/INTEGRATION_CONTRACT.md](docs/INTEGRATION_CONTRACT.md).

## Project documentation

- [Architecture and phases](docs/ARCHITECTURE.md)
- [Security model](docs/SECURITY.md)
- [Agent handoff and work queue](docs/AGENT_HANDOFF.md)
- [Desktop Commander research notes](docs/UPSTREAM_RESEARCH.md)
- [Integration contract](docs/INTEGRATION_CONTRACT.md)

## Licensing and upstream research

The SMB repository is GPL-3.0. DesktopCommanderMCP is a separate MIT-licensed project. This scaffold does not copy Desktop Commander source code. Any future code reuse must preserve upstream copyright and license notices, identify the exact source files and commit, and be reviewed for compatibility before importing. See [UPSTREAM_RESEARCH.md](docs/UPSTREAM_RESEARCH.md).
