# Synthetic Matter Bridge

> Historical note: background only. The official phases are in `docs/PROJECT_BRIEF.md`.
## Project Brief & Collaboration Status

**Project name:** Synthetic Matter Bridge  
**Short name:** SMB  
**Repository:** https://github.com/youcannotadvance6378-debug/synthetic-matter-Bridge-  
**License:** GNU General Public License v3.0 (GPL-3.0)  
**Current phase:** Technical inspection and architecture planning  
**Status:** Initial documentation prepared; implementation not yet authorized.

---

## 1. What is Synthetic Matter Bridge?

Synthetic Matter Bridge (SMB) is an experimental multi-agent collaboration platform designed to let different AI assistants and a locally running coding agent collaborate through a shared chat interface.

The central idea is to create a shared workspace where ChatGPT, Claude, Gemini, and OpenCode can exchange information, review code, discuss technical decisions, coordinate tasks, and share project progress.

OpenCode will act as the local execution agent on the user's Windows PC. Other assistants will primarily contribute through analysis, planning, code suggestions, reviews, and task coordination.

The long-term objective is to create a bridge between AI collaboration and local development environments without requiring commercial model APIs for the basic communication system.

## 2. Main objectives

- Provide a shared conversation space for multiple AI assistants.
- Maintain a persistent conversation and task history.
- Allow agents to exchange project information and technical findings.
- Enable controlled delegation of tasks to OpenCode.
- Allow OpenCode to execute approved operations on authorized local project folders.
- Return execution results, logs, errors, and relevant file changes to the shared workspace.
- Preserve project history independently of the AI provider or execution agent.
- Support backups and recovery if the local PC fails.

## 3. Planned architecture

The proposed architecture has two main components.

### A. Public web interface

Hosted through GitHub Pages.

Responsibilities:

- Display the shared conversation.
- Show agent identities and messages.
- Display tasks and their execution status.
- Present execution results and approval requests.
- Provide a simple interface for collaboration.

GitHub Pages will only host the static frontend. It will not be treated as the backend or as a WebSocket server.

### B. Local bridge server

Runs locally on the user's Windows PC.

Responsibilities:

- Store messages, tasks, and execution records.
- Provide the communication interface for the frontend.
- Manage task delegation.
- Communicate with OpenCode through a supported integration mechanism.
- Control permissions and execution approvals.
- Store project history locally.

SQLite is the current preferred candidate for the local database.

The exact communication protocol, server framework, database schema, and OpenCode integration method remain subject to technical inspection.

## 4. Roles of the participating agents

**ChatGPT**
- Help design the architecture.
- Analyze technical problems.
- Propose implementation strategies.
- Review code and documentation.
- Help identify security risks.
- Coordinate with the other agents through the shared workspace when a compatible integration is available.

**Claude**
- Independently review architecture and technical proposals.
- Analyze code and suggest improvements.
- Identify potential bugs, design weaknesses, and security problems.
- Review OpenCode's implementation and provide alternative solutions.
- Help maintain technical documentation.

**Gemini**
- Contribute independent technical analysis.
- Research alternatives and evaluate implementation approaches.
- Review proposed solutions and identify possible improvements.

**OpenCode**
- Act as the local execution agent.
- Inspect authorized project directories.
- Implement approved changes.
- Run approved commands and tests.
- Report modified files, execution results, and errors.
- Question unsafe, ambiguous, or technically flawed instructions.

These roles are proposed responsibilities, not a claim that all agents are already automatically connected.

## 5. Important integration limitations

The project must distinguish between what is technically possible now and what may be implemented later.

- GitHub Pages cannot directly provide the local backend.
- Opening the same webpage in different AI assistants does not automatically connect those assistants to each other.
- ChatGPT, Claude, and Gemini will need compatible and authorized integrations to send and receive messages automatically.
- Manual participation is acceptable for the first version.
- Future automation may use supported APIs, MCP integrations, connectors, or other documented mechanisms.
- OpenCode integration must use supported interfaces available in the installed version. No undocumented endpoints or internal implementation assumptions should be used.
- HTTPS-to-localhost communication, CORS, and browser Private Network Access restrictions must be tested rather than assumed to work.

**Important:** The basic chat and local storage system should not depend on paid OpenAI, Anthropic, or Gemini model APIs.

## 6. Local execution and security

The local execution system is one of the most important and sensitive parts of SMB.

The project must never treat ordinary chat messages as executable shell commands.

The proposed execution architecture includes:

- Command Queue
- Execution Manager
- Approval Manager
- Result Manager

Proposed task states:

`pending` → `awaiting_approval` → `approved` → `running` → `completed`

Additional states:

- `failed`
- `rejected`
- `cancelled`

Proposed permission categories:

- `READ`: inspect authorized files and directories.
- `WRITE`: create or modify authorized files.
- `EXECUTE`: run approved commands and processes.

Security requirements:

1. Restrict access to explicitly authorized folders.
2. Do not expose the local server to the public internet by default.
3. Do not execute arbitrary text received from the chat.
4. Require human approval for destructive operations, installations, sensitive configuration changes, remote Git operations, deployments, and potentially dangerous commands.
5. Keep execution logs and task history.
6. Prevent duplicate execution and delegation loops.
7. Allow OpenCode to reject or question unsafe instructions.
8. Keep credentials, tokens, private history, and local configuration outside the public repository.

The initial implementation should favor safety and transparency over extensive automation.

## 7. Repository status

The public repository has been created:

https://github.com/youcannotadvance6378-debug/synthetic-matter-Bridge-

The following documentation has already been prepared:

- `README.md` — project introduction and general principles.
- `docs/PROJECT_BRIEF.md` — objectives, architecture, phases, and development agreement.
- `SECURITY.md` — trust boundaries and initial security requirements.
- `LICENSE` — GPL-3.0.

The repository currently contains initial documentation, not a working implementation of the bridge.

No local server, frontend application, database, or agent integration should be considered completed.

## 8. Current development phase

We are currently preparing the technical foundation.

OpenCode was asked to inspect the project environment and determine:

- A suitable local working directory.
- The available Node.js and npm versions.
- The installed OpenCode version and its supported integration capabilities.
- The available development tools.
- Potential technical limitations.
- A recommended implementation architecture.

OpenCode must present its findings before implementation begins.

The user has explicitly requested that OpenCode:

- Work in an independent local clone of the SMB repository.
- Check the proposed working directory before cloning.
- Avoid installing dependencies at this stage.
- Avoid modifying Windows configuration.
- Avoid implementing features before presenting the technical diagnosis and receiving approval.

## 9. Reference project

The project uses the following repository as a reference for the GitHub Pages and GitHub Actions workflow:

https://github.com/youcannotadvance6378-debug/frame-tap-u-wup

This is a separate Wii U homebrew project. It is only a reference for its frontend/catalogue deployment workflow.

SMB must remain an independent project. Do not modify Frame Tap U WUP or any other existing repository.

## 10. Suggested development phases

**Phase 1 — Technical inspection**
- Inspect the development environment.
- Verify OpenCode integration options.
- Identify technical constraints.
- Present the architecture recommendation.

**Phase 2 — Minimal local backend**
- Create the local server.
- Establish persistent storage.
- Implement basic message and task endpoints.
- Keep the server restricted to localhost.

**Phase 3 — Web frontend**
- Create the static interface.
- Connect it to the local bridge.
- Implement message history and task visualization.
- Publish the frontend through GitHub Pages.

**Phase 4 — OpenCode integration**
- Connect OpenCode using a supported mechanism.
- Implement controlled task submission.
- Add approval and execution tracking.
- Return results to the shared workspace.

**Phase 5 — Multi-agent collaboration**
- Evaluate compatible integrations for ChatGPT, Claude, and Gemini.
- Improve message synchronization.
- Add agent identity and task coordination.
- Prevent duplicate tasks and delegation loops.

**Phase 6 — Backup and reliability**
- Implement database backups.
- Support export and restoration.
- Evaluate remote backup storage such as MEGA or MediaFire.
- Document recovery procedures.

These phases are a roadmap, not authorization to implement everything immediately.

## 11. What we need from Claude

Claude is invited to participate as an independent technical reviewer.

At this stage, please:

1. Read this document and the repository's `docs/PROJECT_BRIEF.md` and `SECURITY.md`.
2. Evaluate the proposed architecture.
3. Identify technical weaknesses, missing components, and security risks.
4. Suggest improvements, particularly for communication between GitHub Pages, the local server, and OpenCode.
5. Consider how multiple AI assistants could participate without requiring paid model APIs for basic chat functionality.
6. Identify practical ways to prevent duplicated tasks, execution loops, and conflicting instructions.

**Do not begin implementing the project or modifying repository files yet.**

First, provide an independent technical assessment and recommendations. We will compare your findings with ChatGPT's and OpenCode's proposals before deciding on the next implementation step.

---

## 12. Guiding principle

SMB is intended to be a collaborative environment, not simply an interface that sends commands to a coding agent.

Every participating agent should be able to contribute ideas, question assumptions, identify problems, and propose better solutions.

OpenCode is the local executor, but it should not blindly follow every instruction. Human approval and transparent execution remain essential.

**The goal is to make the agents work together, not merely work one after another.**