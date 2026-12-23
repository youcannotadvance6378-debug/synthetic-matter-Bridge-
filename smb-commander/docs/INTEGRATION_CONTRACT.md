# SMB Commander ↔ SMB Integration Contract

**Status:** Draft for review. No live endpoint has been verified or implemented in this subproject.

## Authority and ownership

- SMB owns chat messages, participant records, task proposals, approval records, task state, and the authoritative audit trail.
- Commander owns local device state, local workspace policy, and execution-side audit details.
- Commander must not connect directly to SMB's SQLite database.
- Agents can propose tasks. Only the human can authorize privileged operations.

## Transport direction

Preferred initial shape: Commander initiates a connection to SMB on the same Windows host. SMB remains bound to loopback. The exact API paths, authentication handshake, SSE behavior, and payload schema must be read from the actual current SMB source before implementation.

Do not assume the endpoints described in older design documents exist. If the source code is unavailable or incomplete, pause and request the missing implementation rather than inventing endpoints.

## Proposed request envelope

The following is illustrative only and is not an implemented schema:

```json
{
  "schema_version": 1,
  "request_id": "uuid",
  "task_id": "uuid",
  "requested_by": "participant-id",
  "operation": "workspace.list_entries",
  "arguments": {
    "workspace_id": "approved-workspace-id",
    "relative_path": "."
  },
  "requested_scope": "read",
  "approval_ref": null,
  "created_at": "RFC3339 timestamp",
  "expires_at": "RFC3339 timestamp"
}
```

## Required validation

- Versioned schema and strict unknown-field rejection.
- Unique request and task IDs.
- Expiry and replay protection.
- Requester identity from authenticated server context, not a client-supplied display name.
- Workspace ID lookup against locally approved roots.
- Operation allowlist and per-device scope.
- Explicit approval reference for any operation requiring approval.
- Bounded request/response sizes and execution time.
- Idempotency and no automatic replay after uncertain completion.

## Event and result envelope

Results should include request/task ID, operation, status, start/end timestamps, bounded output, structured error code, and audit correlation ID. Never return environment variables, tokens, full process command lines, or unrelated local data.

## Required contract tests

- Unknown operation denied.
- Unknown schema version denied.
- Expired request denied.
- Duplicate request does not repeat side effects.
- Revoked token denied.
- Read token cannot perform write.
- Workspace traversal denied.
- Request cannot alter its own approval state.
- Server outage does not trigger an unauthenticated fallback.
