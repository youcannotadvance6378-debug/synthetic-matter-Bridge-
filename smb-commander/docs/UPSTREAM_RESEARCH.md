# Desktop Commander — Upstream Research

## Projects are distinct

### DesktopCommanderMCP

Repository: https://github.com/wonderwhy-er/DesktopCommanderMCP

- The public repository identifies the project as MIT licensed.
- It contains a local MCP server and a remote-device component.
- The local tools include filesystem and terminal/process capabilities.
- Its remote-device README describes a local process that connects to the Desktop Commander Remote MCP service.
- The documented remote-device workflow requires Node.js 22.12+ and a Desktop Commander account.
- The package currently has a substantial dependency surface. Do not import the whole package just to reuse a narrow capability.

Sources:
- https://github.com/wonderwhy-er/DesktopCommanderMCP
- https://github.com/wonderwhy-er/DesktopCommanderMCP/blob/main/package.json
- https://github.com/wonderwhy-er/DesktopCommanderMCP/blob/main/src/remote-device/README.md

### Remote Desktop Commander

Repository: https://github.com/desktop-commander/remote-desktop-commander

- The public repository says it contains manifests, documentation, and issue tracking for the hosted service.
- The hosted service implementation is not open source.
- It describes an OAuth 2.0 remote MCP endpoint and a hosted relay.
- The local agent still executes under the local user's OS permissions.

Source: https://github.com/desktop-commander/remote-desktop-commander

## Relevance to SMB Commander

The most relevant reference is the local MCP server's tool design and its documented remote-device lifecycle. However, the remote-device component is designed to connect to Desktop Commander's own hosted service; it is not a drop-in standalone SMB client.

The safer initial plan is to define our own small client and transport against SMB's actual documented API, while using DesktopCommanderMCP as a reference for capability design and UX.

## Reuse checklist before copying any source

- [ ] Pin the exact upstream commit SHA.
- [ ] Identify the exact source files to reuse.
- [ ] Verify MIT license text and preserve copyright notices.
- [ ] Review transitive dependencies and install scripts.
- [ ] Review network destinations, telemetry, update behavior, credential storage, and subprocess behavior.
- [ ] Remove or disable unrelated features only in a way allowed by the license and clearly documented.
- [ ] Add attribution and a third-party notices file.
- [ ] Run static analysis and tests on the imported subset.
- [ ] Confirm no dependency requires the Desktop Commander hosted service.
- [ ] Confirm Windows compatibility and least-privilege behavior.

## Current decision

No source code has been copied. No Desktop Commander binary or installer should be downloaded or executed as part of this project. The user's Avast quarantine incident remains unresolved pending upstream maintainer investigation; this project must not bypass antivirus controls.
