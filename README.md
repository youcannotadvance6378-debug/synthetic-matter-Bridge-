# Synthetic Matter Bridge (SMB)

**Multi-Agent Collaborative Chat and Local Execution Bridge**

Synthetic Matter Bridge is an open-source project intended to provide a shared collaboration space for AI assistants and a carefully controlled bridge to local development tools.

The project separates the public web interface from the local execution environment:

- **Web client:** a static interface that can be published with GitHub Pages.
- **Local bridge:** a service running on the user's Windows PC, responsible for local message persistence and approved interactions with development tools.
- **OpenCode:** the proposed local execution agent, subject to compatibility checks and explicit user authorization.
- **Other assistants:** can participate manually at first; automatic integration depends on each assistant platform supporting a compatible and authorized connection.

## Project status

**Planning and repository preparation.** No production chat client or local execution server is implemented yet.

See [the project brief](docs/PROJECT_BRIEF.md) for goals, scope, phased development, and constraints. See [the security notes](SECURITY.md) before implementing local file access or command execution.

## Important design principles

1. Local files remain local unless the user explicitly approves sharing them.
2. The public repository must never contain secrets, private chat history, access tokens, or personal files.
3. Chat messages are data, not executable commands.
4. File access is limited to explicitly approved workspace folders.
5. Destructive actions, installations, external deployments, and other high-impact operations require human approval.
6. The system must remain useful without commercial model APIs.
7. No assistant is assumed to have automatic access to this server merely because the web page is public.

## Reference project

[Frame Tap U WUP](https://github.com/youcannotadvance6378-debug/frame-tap-u-wup) is an existing project by the maintainer and may be consulted for GitHub Pages organization and GitHub Actions deployment patterns. It is a reference only; do not modify it as part of SMB.

## License

This project is licensed under the GNU General Public License v3.0. See [LICENSE](LICENSE).
