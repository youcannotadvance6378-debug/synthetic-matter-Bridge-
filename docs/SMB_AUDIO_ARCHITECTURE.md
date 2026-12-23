# SMB Audio Architecture Proposal

**Status:** Proposed architecture — research/prototype required  
**Scope:** Windows audio capture, virtual devices, routing, transcription, and voice output for SMB meetings.  
**Implementation status:** No driver or audio engine has been implemented by this document.

## 1. Design objective

Provide an optional Windows audio subsystem that can:
- Capture the user's physical microphone.
- Capture system playback (loopback).
- Optionally capture selected application/process audio separately.
- Keep source tracks separate, with an optional mixed monitor output.
- Transcribe speech and associate transcript segments with trustworthy source metadata where available.
- Play agent voices one at a time under the SMB meeting turn manager.
- Expose virtual microphone/speaker endpoints only if a concrete application-compatibility need justifies them.

**Core recommendation:** capture broadly when explicitly enabled, but preserve separate source tracks internally. Do not collapse all audio into one irreversible mixed stream.

## 2. Proposed component architecture

```text
Windows physical microphone
        | WASAPI capture
        v
SMB Capture Service -------------------------------+
        |                                          |
Windows default render endpoint                    |
        | WASAPI loopback                           |
        v                                          |
System playback track                              |
                                                   v
Optional per-process capture --> SMB Audio Router / Source Registry
                                                   |
                       +---------------------------+------------------+
                       |                           |                  |
                 Track buffers                Transcription       Metering
                       |                      / diarization       / VAD
                       |                           |
                       +---------------------------+
                                                   |
                                      SMB meeting event API
                                                   |
                                      transcript + timestamps
                                                   |
                                    meeting identity/turn manager
                                                   |
                                    TTS / agent audio responses
                                                   |
                                         SMB Audio Mixer
                                                   |
                                    physical speakers/headphones
                                                   |
                                 optional virtual output endpoint
```

Audio capture, transcription, meeting identity, and playback should be separate modules with explicit interfaces.

## 3. Windows capture strategy

### 3.1 Microphone capture
- Use WASAPI shared-mode capture for the selected physical input device.
- Enumerate devices and handle device changes, unplugging, default-device changes, sample-rate negotiation, and permission errors.
- Keep microphone audio as its own track.
- Provide a visible microphone activity indicator, mute control, and global capture pause.

### 3.2 Whole-system playback capture
- Use WASAPI loopback on the selected render endpoint to capture the audio Windows sends to that endpoint.
- Loopback generally captures the endpoint's mixed render stream; it does not inherently identify which application produced each sample.
- Keep this track separate from the microphone.
- Do not feed SMB's own TTS playback back into transcription by default. Use playback reference/exclusion, routing separation, or explicit source tags to prevent feedback loops.

### 3.3 Per-application/process capture
- Investigate Windows Audio Session APIs (sessions/process IDs) for identifying active audio-producing applications.
- Investigate the documented process-loopback capture mechanism available on supported Windows versions. Confirm exact OS build/API requirements during implementation against current Microsoft documentation.
- Where reliable process-level capture is unavailable, label the source as mixed system playback rather than inventing an application identity.
- Do not promise perfect separation: applications may share processes, use multiple sessions, or route through different endpoints.

### 3.4 Initial implementation choice
Start with user-mode capture using WASAPI. A small native helper (C++/Win32) may be preferable for advanced process-loopback/session handling; Python can orchestrate devices, queues, transcription, and the SMB API. Evaluate libraries only after confirming their Windows WASAPI capabilities and licensing.

Do not start by writing a custom kernel-mode audio driver.

## 4. Virtual microphone and speaker devices

Virtual devices are optional compatibility adapters, not the core capture mechanism.

Potential uses:
- Present an SMB virtual microphone to an application that expects a standard microphone input.
- Present an SMB virtual speaker/render endpoint for routing audio into or out of selected applications.
- Create an isolated audio path for an agent client so its voice can be captured independently.

Recommended sequence:
1. Prototype capture and routing with existing physical endpoints and WASAPI.
2. If an application needs a virtual endpoint, evaluate a maintained, signed, reputable virtual audio driver (for example, a virtual cable product) and review its license, installer provenance, signing, and compatibility.
3. Keep the virtual driver optional and independently uninstallable.
4. Only consider a custom driver after the user-mode design proves insufficient and the project has a clear maintenance/signing plan.

A custom Windows audio driver entails Windows Driver Kit/WDK, kernel-mode debugging, signing requirements, OS-version compatibility, installer/uninstaller work, and a much larger support burden. It is not justified for the first milestone.

## 5. Source identity and speaker identity

Never treat a voice's perceived gender, accent, or spoken name as authentication.

Use a layered identity model:
- **Authenticated agent source:** trusted SMB adapter/session identity, when available.
- **Application/process source:** Windows process/session metadata, when capture is isolated and reliable.
- **Declared speaker label:** spoken prefix such as “Claude:” or UI selection.
- **Unknown/mixed:** use when the source cannot be established.

A proposed presentation assignment is two feminine-sounding and two masculine-sounding synthetic voices, one stable voice per agent. Voice selection is configurable and is only a recognition aid. The trusted speaker label must come from SMB's authenticated message/source metadata, not from acoustic inference.

For a single mixed loopback recording, diarization may estimate speaker turns but cannot reliably prove which AI provider generated a voice. Prefer isolated application tracks or direct text/audio events from each agent adapter.

## 6. Transcription pipeline

Suggested stages:
1. Capture PCM frames with device ID, track ID, monotonic timestamp, and sample format.
2. Apply voice activity detection (VAD) to avoid transcribing silence.
3. Buffer short segments with overlap to avoid clipping words.
4. Transcribe locally or through an explicitly selected provider.
5. Attach source confidence and provenance to each transcript segment.
6. Publish transcript events to SMB with meeting ID, participant ID (if verified), track ID, timestamps, and confidence.
7. Allow corrections without destroying the original transcript provenance.

Keep raw audio retention off by default. Provide explicit per-source consent, retention controls, and a visible recording state. Do not capture private or unrelated application audio without the user's deliberate selection.

## 7. Voice output and turn management

- Each agent receives a configurable TTS voice profile.
- Initial presentation proposal: ChatGPT and Gemini use masculine-sounding voices; Claude and OpenCode use feminine-sounding voices. The mapping is a preference, not a technical requirement.
- The meeting moderator grants one speaking slot at a time.
- Agent outputs are queued; no overlapping playback by default.
- The human can interrupt, mute an agent, pause all audio, or stop the meeting.
- Preserve the original text response alongside generated speech.
- If TTS is unavailable, fall back to text.

## 8. Echo, feedback, and loop prevention

- Exclude SMB's own output from the default user-microphone transcription path where possible.
- Tag generated playback with a session/track identifier.
- Avoid routing the same output back into the same input.
- Use acoustic echo cancellation only when necessary; digital routing separation is preferable.
- Detect repeated transcript hashes or repeated source events and suppress accidental loops.
- Provide a global audio stop control.

## 9. Proposed software modules

```text
SMB-Audio/
  README.md
  docs/
    ARCHITECTURE.md
    WINDOWS_AUDIO_RESEARCH.md
  smb_audio/
    devices.py
    wasapi_capture.py
    process_capture.py
    source_registry.py
    audio_router.py
    transcription.py
    turn_manager.py
    tts_output.py
    mixer.py
    privacy.py
  tests/
    test_source_identity.py
    test_event_ordering.py
    test_loop_prevention.py
```

This is a proposed layout, not a committed implementation.

## 10. Suggested milestones

### A0 — Feasibility spike
- Enumerate physical audio devices.
- Capture microphone and WASAPI loopback independently.
- Display separate level meters.
- Confirm sample formats, latency, device-change handling, and CPU use.

### A1 — Transcription prototype
- Add VAD and transcription.
- Emit timestamped transcript segments.
- Keep source as microphone or mixed system playback; do not claim per-app identity yet.

### A2 — Application source separation
- Prototype process/session identification and process-loopback capture on the user's Windows build.
- Test browsers and representative desktop apps.
- Document cases where only mixed playback is available.

### A3 — SMB meeting integration
- Publish transcript events to the local SMB API.
- Link each segment to meeting ID and authenticated participant/source when known.
- Add privacy controls and transcript export.

### A4 — Agent voice playback
- Add configurable TTS profiles and serialized turn queue.
- Test two feminine-sounding and two masculine-sounding voices.
- Implement interruption, mute, and loop prevention.

### A5 — Optional virtual endpoints
- Evaluate a signed third-party virtual audio device only if an application requires it.
- Validate installation, removal, permissions, driver signing, and Windows compatibility.
- Do not bundle or install a driver without explicit user approval.

### A6 — Custom driver decision
Proceed only if a documented requirement cannot be met by WASAPI and a supported existing virtual device. Produce a separate driver design, threat/maintenance assessment, test matrix, and signing plan before implementation.

## 11. Risks and constraints

- Whole-system loopback is a mixed stream and may not identify the originating application.
- Process-level capture support depends on Windows version and application behavior; it requires testing.
- TTS and transcription providers may send audio to cloud services. The UI must disclose this and let the user choose local or remote processing.
- Audio devices can disappear or change formats during a meeting.
- Latency, CPU load, echo, and feedback require measurement on the actual PC.
- Voice gender presentation does not authenticate a speaker.
- Recording laws and consent requirements vary; the user must control what is captured and shared.
- Do not commit audio recordings, API keys, OAuth tokens, or private transcripts to the public repository.

## 12. Acceptance criteria for the first prototype

- Microphone and system loopback are captured as distinct tracks.
- A visible indicator shows exactly which sources are active.
- The user can mute each source and stop all capture immediately.
- Transcript events include timestamps and honest source labels.
- SMB TTS output is not recursively transcribed.
- No custom kernel driver is required.
- The prototype can run without changing Windows' default audio devices.
- Per-application attribution is shown only when verified by the capture mechanism.

## 13. References to verify during implementation

Use current Microsoft documentation as the source of truth:
- WASAPI: https://learn.microsoft.com/windows/win32/coreaudio/wasapi
- Loopback recording: https://learn.microsoft.com/windows/win32/coreaudio/loopback-recording
- Audio sessions: https://learn.microsoft.com/windows/win32/coreaudio/audio-sessions
- Windows Driver Kit: https://learn.microsoft.com/windows-hardware/drivers/download-the-wdk

This proposal is intentionally conservative: prove the user-mode capture/routing design first, then decide whether a virtual endpoint is needed. A virtual driver is not required to make SMB meetings, turn-taking, or transcription work.
