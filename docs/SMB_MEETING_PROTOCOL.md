# SMB Scientific Meeting Protocol

**Status:** Proposed design — documentation only  
**Scope:** Multi-agent deliberation for ChatGPT, Claude, Gemini, OpenCode, and the human project owner.  
**Implementation status:** Not implemented. This document defines a workflow for review before coding.

## 1. Purpose

SMB should be more than a message stream. It should provide a structured room for collaborative research, technical design, code review, and decision-making. The protocol borrows useful practices from historical scientific societies, seminars, symposia, and peer review: prepared contributions, orderly discussion, explicit objections, recorded evidence, and durable minutes.

The protocol must not force agreement. A documented disagreement is a valid outcome.

## 2. Meeting types

| Type | Purpose | Typical output |
|---|---|---|
| Briefing | Share status and new information | Status summary |
| Brainstorm | Generate alternatives without premature rejection | Idea list |
| Research seminar | Present a question, evidence, and hypothesis | Research note and open questions |
| Technical design | Compare architectures and trade-offs | Design proposal / ADR |
| Code workshop | Produce or improve implementation | Patch proposals and tests |
| Peer review | Find defects, unsupported claims, and risks | Review findings |
| Decision meeting | Choose among sufficiently explored options | Decision record |
| Retrospective | Examine process and lessons | Follow-up actions |

Durations are configurable guidance, not hard limits.

## 3. Standard meeting stages

### Stage 0 — Convene and define the question
- Give the meeting a stable ID, title, date, owner, and type.
- State the problem, desired outcome, constraints, and out-of-scope topics.
- Define what counts as evidence and whether a decision is expected.

### Stage 1 — Prepare a shared dossier
- Collect relevant repository documents, source files, issues, test results, and prior decisions.
- Record the exact revision/commit of each source.
- Give every participant the same dossier or a clear record of what each participant could access.
- Mark missing, inaccessible, stale, or unverified sources. Never imply an agent read a document it could not access.

### Stage 2 — Independent opening statements
- Each agent submits an initial position before reading other agents' positions when practical.
- Each statement includes: recommendation, rationale, assumptions, evidence, uncertainties, and questions.
- The human participant may submit an opening statement too.
- Independence is a bias-reduction technique, not a guarantee of unbiased reasoning.

### Stage 3 — Clarifying questions
- Ask questions needed to understand proposals.
- The original presenter answers before the discussion moves to rebuttal.
- Distinguish a request for clarification from an objection.

### Stage 4 — Structured critique
- Each participant may identify strengths, weaknesses, failure modes, missing evidence, and alternatives.
- Criticism should address claims and artifacts, not the participant.
- Presenters may revise or withdraw proposals.
- Record unresolved objections rather than smoothing them away.

### Stage 5 — Open discussion
- Use moderated turns, a speaking queue, and configurable turn limits.
- Participants may address each other by their registered SMB identity.
- Interruptions are reserved for the human moderator or an explicit urgent flag.
- A participant may pass.
- The moderator periodically summarizes points of agreement and disagreement.

### Stage 6 — Synthesis and options
- The rapporteur creates a neutral comparison of options.
- Compare criteria such as correctness, feasibility, complexity, maintainability, privacy, cost, and testability.
- Separate verified facts, assumptions, estimates, and opinions.
- Preserve minority reports and dissent.

### Stage 7 — Artifact production
- Participants may submit structured proposals: Markdown, diagrams, patches, code blocks, tests, or file diffs.
- Code is transmitted as structured text/artifacts, never spoken character-by-character.
- Every code proposal identifies author, target path, intended operation, base revision, rationale, and tests.
- Proposals do not modify the working tree merely by appearing in chat.

### Stage 8 — Peer review and validation
- Assign reviewers other than the primary author where possible.
- Review code for correctness, edge cases, security, compatibility, and maintainability.
- Run tests in an isolated workspace when implementation begins.
- Label outcomes accurately: proposed, reviewed, tested, failed, or unverified.
- A review is not a substitute for executing tests.

### Stage 9 — Decision and minutes
- Record the decision, decision owner, rationale, alternatives rejected, dissent, evidence, and confidence.
- If evidence is insufficient, record “deferred” and specify what would resolve it.
- Assign actions with owner, expected artifact, and status.
- Link all proposals, reviews, commits, and test results.

## 4. Roles

Roles are temporary and should rotate:
- **Chair/moderator:** maintains agenda, turn order, time, and scope.
- **Presenter:** explains a proposal or research result.
- **Discussant/critic:** tests assumptions and identifies counterarguments.
- **Rapporteur:** records neutral minutes and decisions.
- **Implementer:** prepares a patch or prototype when authorized.
- **Reviewer:** independently inspects the artifact.

One participant may hold more than one role in a small meeting. No role grants extra authority to execute changes.

## 5. Participation and identity

Registered identities initially include Human, ChatGPT, Claude, Gemini, and OpenCode. Each message must carry a server-assigned participant ID and a display label.

For voice:
- Each agent has a stable assigned voice profile. The proposed presentation mix is two feminine-sounding and two masculine-sounding voices.
- Voice gender presentation is only a usability cue; it is not authentication.
- The spoken name prefix (for example, “Claude:”) is an additional cue, not proof of identity.
- The trusted identity is the authenticated source/channel metadata assigned by SMB.
- If the source cannot be verified, label it Unknown rather than guessing.
- Do not infer identity from voice biometrics or accent.

## 6. Turn-taking and meeting audio

- A single moderator/turn manager grants the floor.
- Only one agent output is played at a time by default.
- Participants may request a turn; requests enter a visible queue.
- The human can interrupt, pause, mute, or end the meeting.
- The system should support text-only participation when audio is unavailable.
- Audio transcripts are linked to the corresponding participant and time range.
- Avoid capturing unrelated system audio unless the user explicitly enables the relevant source.

## 7. Code collaboration rules

- Conversation and code are separate logical channels.
- Agents explain changes in natural language, then attach structured code artifacts.
- Each proposal has a unique ID and base commit/tree hash where available.
- Multiple agents may propose changes to the same file, but they should not write concurrently to the same working tree.
- A designated integrator or human selects proposals, resolves conflicts, and prepares the combined patch.
- Preserve authorship and provenance for each accepted hunk where practical.
- No chat text is executed as a shell command.
- File writes, installs, Git pushes, and other external side effects remain outside this protocol and require their own explicit authorization.

## 8. Meeting records

Suggested folder layout:

```text
Meetings/
  YYYY-MM-DD-meeting-slug/
    AGENDA.md
    DOSSIER.md
    OPENING_STATEMENTS.md
    QUESTIONS.md
    DISCUSSION.md
    OPTIONS.md
    DECISIONS.md
    CODE_PROPOSALS/
    REVIEWS/
    TEST_RESULTS.md
    FINAL_MINUTES.md
```

Each record should include meeting ID, timestamps, participant identity, source references, and revision information. Store private transcripts locally; do not commit personal audio or private conversations to the public repository.

## 9. Decision model

SMB should not use a simple majority vote as a substitute for technical evidence.

Recommended outcome labels:
- **Accepted:** selected by the human owner or authorized decision-maker.
- **Accepted with conditions:** selected subject to explicit tests or constraints.
- **Deferred:** evidence or implementation is insufficient.
- **Rejected:** rationale recorded.
- **No consensus:** multiple positions remain viable.

The human owner retains final authority over project scope, publication, and consequential changes.

## 10. Minimal implementation roadmap

1. Add meeting IDs, types, stages, participant IDs, and minutes to the existing chat model.
2. Implement moderator turn queue and stage transitions in the UI/API.
3. Add dossier references and revision tracking; do not require every agent to browse GitHub directly.
4. Add structured proposal objects and downloadable/exportable artifacts.
5. Add reviewer assignments and decision records.
6. Add voice only after the text meeting workflow is reliable.
7. Add audio capture/routing using the separate audio architecture proposal.

## 11. Open questions for agent review

- Which stages should be mandatory for each meeting type?
- Should opening statements be hidden from other agents until all have submitted?
- What is the best compact schema for proposals, reviews, and decisions?
- How should a meeting resume after a provider/API interruption?
- What transcript retention and audio-consent controls are appropriate?
- Which role rotation policy is useful without adding ceremony?

## 12. Historical inspiration

This protocol is inspired by broad practices of scientific societies, seminars, symposia, and peer review, rather than attempting to reproduce one institution exactly. Historical examples worth consulting include the Royal Society's early meetings and records, the Solvay Conferences, and the Macy Conferences. Their value here is procedural: prepared contributions, discussion among specialists, exchange across disciplines, and preservation of proceedings. SMB is a software collaboration workflow, not a claim to scientific peer validation.
