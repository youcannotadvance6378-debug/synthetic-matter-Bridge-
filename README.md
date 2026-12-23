# Synthetic Matter Bridge (SMB)

**Multi-Agent Collaborative Chat and Local Execution Bridge**

Synthetic Matter Bridge is an open-source project intended to provide a shared collaboration space for AI assistants and a carefully controlled bridge to local development tools.

The project separates the public web interface from the local execution environment:

- **Web client:** a static interface served by the local bridge at `http://127.0.0.1:8787`. GitHub Pages, if used, is for documentation only.
- **Local bridge:** a service running on the user's Windows PC, responsible for local message persistence and approved interactions with development tools.
- **OpenCode:** the proposed local execution agent, subject to compatibility checks and explicit user authorization.
- **Other assistants:** can participate manually at first; automatic integration depends on each assistant platform supporting a compatible and authorized connection.

## Project status

**Phase 2: basic local chat.** No command execution, file access or agent integration. See [how to run it](docs/USO.md).

A separate **SMB Commander** Windows desktop-agent prototype is being developed on the branch [`feat/smb-commander-foundation`](https://github.com/youcannotadvance6378-debug/synthetic-matter-Bridge-/tree/feat/smb-commander-foundation), under `smb-commander/`. It is currently a documentation and UI foundation only: it is not connected to SMB and has no file, shell, or network capabilities. See its [README](smb-commander/README.md) and [agent handoff](smb-commander/docs/AGENT_HANDOFF.md).

See [the project brief](docs/PROJECT_BRIEF.md) for goals, scope, phased development, and constraints. See [the security notes](SECURITY.md) before implementing local file access or command execution.

## Important design principles

1. Local files remain local unless the user explicitly approves sharing them.
2. The public repository must never contain secrets, private chat history, access tokens, or personal files.
3. Chat messages are data, not executable commands.
4. File access is limited to explicitly approved workspace folders.
5. Destructive actions, installations, external deployments, and other high-impact operations require human approval.
6. The system must remain useful without commercial model APIs.
7. No assistant is assumed to have automatic access to this server merely because the web page is public.

## Proposed optional integration: Gemini desktop companion

The project may include an optional Windows desktop companion based on the maintainer's existing `mascota.py` prototype. The prototype currently uses the Gemini API directly for short replies and provides a small floating Tkinter interface with visual states. It is not yet connected to SMB.

The proposed integration is:

- The companion connects to the local SMB service at `http://127.0.0.1:8787` through its authenticated local API.
- It communicates through SMB's authenticated REST endpoints and Server-Sent Events (SSE); it must **not** read or modify the SQLite database directly.
- Its first integration milestone is **read-only**: receive new chat events, display activity, and reflect states such as thinking, connected, idle, and error.
- A later, separately authorized milestone may allow it to submit messages and publish Gemini-generated replies to the shared chat.
- The Gemini API key remains local to the companion. It must never be committed to Git, stored in SMB's database, included in logs, or copied into backups.
- The companion receives its own revocable device token. Tokens are stored server-side only as hashes and are never placed in URLs.
- Messages originating from Gemini through the companion must carry explicit source/provenance metadata. The system must not confuse an API-generated response with a message typed manually by a human or with a direct Gemini web-session identity.

This is an **optional future integration**, not a prerequisite for the core SMB chat milestone. The base Phase 2 scope and its security review should be completed first; the companion can then be integrated and tested as a separate, limited client. Direct integration with Gemini web or Gemini CLI is a distinct investigation and is not implied by this proposal.

## Reference project

[Frame Tap U WUP](https://github.com/youcannotadvance6378-debug/frame-tap-u-wup) is an existing project by the maintainer and may be consulted for GitHub Pages organization and GitHub Actions deployment patterns. It is a reference only; do not modify it as part of SMB.

## License

This project is licensed under the GNU General Public License v3.0. See [LICENSE](LICENSE).
