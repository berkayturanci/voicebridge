# Changelog

All notable changes to voicebridge are documented here. This project adheres to
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.8.2] - 2026-12-07

### Added
- **Voice mode (spoken answers)**: per-session `voiceMode` (on by default for
  voice sessions) asks the agent to answer like a phone call. Claude receives
  it via `--append-system-prompt` (local and persistent live), Ollama as a
  system message, other agents as a prompt prefix. The instruction is
  configurable with `VOICE_STYLE_PROMPT` / `VOICE_STYLE_PROMPT_FILE`;
  `VOICE_MODE_DEFAULT` sets the default.
- **Speech filter**: `/api/ask` streams now carry `speech` events with code
  blocks, markdown, links and long paths stripped; the web UI speaks those
  while the chat still shows the full reply. `/api/tts` applies the same filter.

- **Narrator**: for voice-mode sessions, a provider-neutral summarizer
  (Anthropic Haiku, OpenAI-compatible, or Ollama) speaks a one-sentence
  progress update every `NARRATOR_INTERVAL_MS` while the agent works, boils
  long final replies down to 1–2 sentences, and announces pending approvals.
  "Read the full answer" / "tam cevabı oku" speaks the last full reply. Falls
  back to raw speech when the model is unavailable; summary latency is logged.
  New `narration` and `tool_result` stream events, `GET /api/narrator`,
  `POST /api/listening`, `GET /api/sessions/:id/last-reply`.

- **Voice agent (router)**, off by default (`VOICE_AGENT=1`, the web UI's
  *Voice agent* switch, or `voiceAgent` per request): a small model plans
  `send_to_session`, `stop_session`, `get_status`, `read_full_answer` and
  `list_sessions` calls. "Stop, add X, then continue" happens in one step;
  sessions are addressed by name (asks when ambiguous); commit/push/delete
  instructions need a spoken yes. Falls back to sending the utterance to the
  current session when off or when the model is unavailable.
- `SUMMARY_PROVIDER=claude-cli`: summaries and voice-agent plans can use the
  `claude` CLI already logged in on the machine (`claude -p --model haiku`,
  run from a temp dir), so no API key is needed. `auto` picks it when no API
  key or URL is configured and the CLI is installed.
- Turns the voice agent starts in another session announce their approvals
  and their result on the session you are on (`narration` kind `background`).
- **Mobile app** speaks what the bridge sends for voice-mode sessions:
  filtered `speech`, final summaries, and progress / approval /
  background-session notices (queued so they never overlap). Older bridges
  keep the app's own read-the-lead behaviour.
- **Full-Duplex WebSocket Live Session Sync (`/ws`)**: Multi-device pub/sub hub broadcasting turns, streaming deltas, tool activities, approvals, and session lifecycle events in real-time.
- **Aider & Google Gemini CLI Adapters**: Added support for Aider (`aider`, with `code`, `architect`, `ask`, `auto` modes) and Google Gemini CLI (`gemini`, with `default`, `yolo`, `sandbox` modes) with conversation continuity.
- **Interactive Tool Approval Cards**: Added `src/services/approvals.js` and REST/WebSocket approval endpoints (`/api/approvals`), rendering live Approve/Reject prompt cards in chat and Talking Mode.
- **WebAudio / WASM Voice Activity Detection (VAD)**: Real-time audio energy and zero-crossing analysis for dynamic hands-free silence detection and configurable speech-end auto-commit.
- **Git Changes & Unified Diff Viewer Drawer**: Sliding bottom drawer in mobile UI to inspect modified files and review syntax-highlighted git diffs (`GET /api/git/status`, `GET /api/git/diff`).
- **Real-Time Streaming STT (`/api/stt-stream`)**: WebSocket audio chunk streaming bridge connecting browser `MediaRecorder` with local `whisper.cpp` server or subprocess.
- **MediaSession API & Headset Controls**: Bluetooth headset and lock screen action integration (`play`, `pause`, `stop`, `nexttrack`, `previoustrack`) with background silent audio keepalive.
- **Session Transcript Export**: 1-tap Markdown (`.md`) and JSON (`.json`) transcript export via Web Share API with file download fallback.
- **Modular Architecture (`src/`)**: Decomposed monolithic `server.js` into modular subsystems (`src/adapters/`, `src/runners/`, `src/services/`, `src/routes/`).

### Changed
- **App**: migrated from `package:flutter/material.dart` (deprecated in
  Flutter 3.50) to `package:material_ui`. The app now needs Flutter 3.47+ /
  Dart 3.13+, and CI builds it on current stable again instead of a pinned
  3.47.6.
- **App (Android)**: Gradle wrapper 9.1.0 → 9.5.0, Android Gradle Plugin
  9.0.1 → 9.3.1 and Kotlin 2.3.20 → 2.4.20, the versions Flutter 3.50's
  template uses (it rejects Gradle < 9.3.1 and AGP < 9.1.1).
- English default strings standardized across all modes, dialogs, and push notifications.
- Reconnection resilience enhanced with `online` and `visibilitychange` listeners and 25s keepalive ping.

### Fixed
- `POST /api/sessions/:id` with `claudeSessionId` / `agentSessionId` no longer
  throws (missing `sanitizeSessionId` import).
- **Desktop packages**: the Mac DMG and Windows installer now bundle the
  desktop `lib/` helpers and the bridge's `src/` modules and `package.json`.
  Builds made since the bridge was split into `src/` were missing them.

## [0.8.1] - 2026-07-16

### Added
- Mac preview DMG verification now runs in CI and uploads a workflow artifact.
- Windows desktop preview packaging now runs in CI and publishes a Windows
  installer artifact.
- The README, desktop docs, and landing site now include a current desktop host
  screenshot.

### Changed
- Desktop Tailscale diagnostics now distinguish missing CLI, logged-out
  Tailscale, DNS/network failures, HTTP status, timeout, and token mismatch.
- Desktop Tailscale Serve command guidance now points directly at the configured
  local bridge URL, for example `tailscale serve --bg http://127.0.0.1:8787`.
- Mac and Windows setup docs, the landing site, and `llms.txt` now point to the
  current release assets.

### Fixed
- Windows troubleshooting docs now cover SmartScreen, agent CLI `PATH`,
  Tailscale connection state, public URL verification, Defender/firewall prompts,
  port conflicts, and tray quit behavior.

## [0.8.0] - 2026-07-14

### Added
- **Mac-first desktop host MVP**: first-run setup now chooses one project folder,
  agent, host/port, optional mobile URL, and generated access token before the
  bridge starts.
- **Desktop QR pairing**: the host app shows a scannable mobile URL and a
  versioned pairing payload; the native mobile app can scan the QR or paste the
  payload to configure itself.
- **Mobile last-seen state**: the bridge exposes authenticated mobile heartbeat
  endpoints, the native app reports activity from settings/session/chat screens,
  and the desktop host shows whether the phone is currently connected.
- **Guided Tailscale setup** in the desktop host: status detection, a copyable
  `tailscale serve --bg <port>` command, and public URL health verification.
- **Unsigned Mac DMG build path** with `npm run dist:mac:unsigned`.

### Changed
- Desktop access tokens are generated automatically and stored with Electron
  `safeStorage` (`macOS Keychain` on Mac) when OS secure storage is available.
- The native app setup script now regenerates iOS/Android launcher icons after
  Flutter platform scaffold generation, so app icons do not fall back to the
  default Flutter mark.

### Fixed
- Desktop startup now preflights the selected project folder, selected agent CLI,
  port binding, and bridge health so failures are shown as actionable diagnostics.

## [0.7.0] - 2026-07-12

### Added
- **QR-code pairing**: scan the bridge's startup QR code to connect instantly,
  instead of typing the bridge URL and access token by hand.
- **First-run onboarding**: a short, skippable explainer shown once before the
  connect screen, covering what VoiceBridge needs on your computer (an agent
  CLI already installed and signed in, Tailscale) — closes a real
  comprehension gap for a stranger downloading the app cold from an app store.

### Changed
- Network/connection failures (unreachable bridge, TLS errors) now show
  actionable in-app messages ("check that your computer is on, Tailscale is
  running...") instead of a raw Dart/OS exception string.
- App Store subtitle and Google Play short description now state the
  PC/Tailscale requirement explicitly, so the store listing itself filters
  out the wrong audience before install.
- Decided and documented the app's pricing model for the upcoming store
  release: free, matching the PolyForm Noncommercial source license — no
  ads, no in-app purchases.

### Fixed
- The App Store Promotional Text draft was 171 characters — one over Apple's
  170-character limit; trimmed to fit.

## [0.6.0] - 2026-07-11

### Added
- Fully-local streaming STT via `/api/stt-stream`, proxying browser microphone
  chunks to a configured local Whisper WebSocket transcriber.

### Changed
- Codex and Antigravity sessions now resume by default with the current
  non-interactive CLI flags and persist continuity state across bridge restarts.
- Codex auto mode now uses the current workspace-write/no-approval invocation
  instead of the removed `--full-auto` flag.
- Antigravity full mode now uses the current `--dangerously-skip-permissions`
  flag instead of the removed `--yolo` alias.
- The smoke test now uses an isolated temporary sessions file instead of the
  developer's persisted bridge sessions.

## [0.5.0] - 2026-06-22

### Added
- **Talking mode — mute** 🎙️: a mic toggle (top-left of the talking screen)
  pauses listening without leaving the conversation; tap the orb or 🎙️ to resume.
- **Voice-reactive orb**: while listening, the orb grows and glows as your speech
  is picked up, with a gentle idle breathing when you're quiet.
- **Community health files** — Code of Conduct, Security policy, issue & pull
  request templates, CODEOWNERS, Dependabot, `.editorconfig`, and `CITATION.cff`.

### Changed
- **License: now [PolyForm Noncommercial 1.0.0](LICENSE)** (previously MIT) —
  free for personal, research, education, and nonprofit use; commercial use
  requires a separate license, and the copyright notice must be kept on copies.
- **CI now runs on GitHub-hosted `ubuntu-latest`** instead of a self-hosted runner.
- **Now fully in English** — the web UI, native app, and desktop control panel,
  plus the README hero and demo images, are all English (default language is
  English; Turkish stays selectable as a speech/voice option).

### Fixed
- **Replies now speak on iOS.** `speechSynthesis` is primed inside the first user
  gesture, so streamed replies are no longer silently blocked by Safari.
- **The mic no longer lingers "in use."** Speech recognizers are released
  (`abort()` + dropped) when idle, on mute/exit, when hands-free is turned off,
  and when the tab is backgrounded — so iOS stops showing the mic as active when
  nothing is listening.
- **Long text fits on mobile.** The new-session project-path field now wraps (it
  was cut off at the right edge), and the talking-mode transcript, activity/system
  lines, and folder-browser names break long URLs/paths instead of overflowing.

## [0.4.0] - 2026-06-14

The "native apps + desktop + richer chat" release.

### Added
- **Native mobile/desktop app (Flutter)** in [`app/`](app/) — iOS, Android, and
  macOS/Windows/Linux from one codebase. Native mic (`speech_to_text`) + TTS
  (`flutter_tts`) so voice works as an installed app (no iOS Safari-tab caveat).
  Session list, streaming chat, talking mode, **persisted history**, **command
  palette** (`/api/commands`), and a **folder browser** (`/api/browse`).
- **Desktop app (Electron)** in [`desktop/`](desktop/) — a Mac `.dmg` / Windows /
  Linux app that runs the bridge with a control panel (start/stop, port/host/
  token, open web UI, **live log + phone QR**) and a **live dashboard** of agents
  and active sessions, plus a tray icon. `electron-builder` bundles the bridge so
  the install is self-contained.
- **Login screen** (web + native) with real token validation against an authed
  endpoint, replacing the `prompt()` flow; re-prompts on a 401.
- **Richer replies** — full markdown (headings, bullet/numbered lists,
  blockquotes, http(s)-only links) and **diff coloring** for ` ```diff ` blocks.
- **Talking mode** — a tunable auto-send silence (0.6–2.5s) and **tap-to-interrupt**
  (barge-in) on the orb while it's speaking.
- Remote **folder browser** for cloud sessions (bridge proxies the runner's
  `GET /browse`).

## [0.3.0] - 2026-06-13

The "talk to it like a person, on your phone" release.

### Added
- **Talking mode** (📞) — a continuous, hands-free voice conversation: speak, it
  auto-sends on a pause, reads the reply aloud, then listens again, with a minimal
  *listening / thinking / speaking* voice screen.
- **Session list home** — the app opens to a list of conversations (mobile
  Claude-Code style) with agent/mode/runner badges and a last-message preview; tap
  to open, **←** to return.
- **Conversation history persists** across reloads (per session, client-side).
- **Command palette** (⌘) — the project's own `.claude/commands` slash commands
  (e.g. `/keel:ship`) and `package.json` npm scripts, searchable; selecting one
  prefills the composer (`GET /api/commands`).
- **Folder browser** — a 📁 tree picker for the project directory
  (`GET /api/browse`), including **remote** dirs for cloud sessions (the bridge
  proxies the runner's `GET /browse`).
- **Settings sheet** (⚙) gathers theme, **chat font size**, language, mode,
  hands-free, cues, voice-friendly, notifications, TTS voice/rate, and session
  actions — decluttering the header/footer so the chat area is bigger.
- **Collapsible output** — long code/output blocks (npm logs, etc.) collapse by
  default with a show-more toggle.
- **Ollama via HTTP API** — streams `/api/chat` with per-session **conversation
  continuity** and a model list (`OLLAMA_URL`, `GET /api/ollama/models`).
- **Cloud-runner parity** — proxied streams are parsed for the activity trail and
  push-on-question, matching local sessions.
- Per-agent **availability** is shown in the picker; empty replies give a
  contextual hint; the mic explains *why* when voice is unavailable (HTTPS / PWA).
- `Escape` closes any open overlay (or exits talking mode).

### Changed
- Antigravity invocation is configurable (`AGY_ARGS`, `AGY_PROMPT_ARG`) for
  builds whose `agy` differs.

## [0.2.1] - 2026-06-13

### Fixed (security)
- A malformed percent-encoded request path (e.g. `GET /%E0%A4%A`) crashed the
  server (an unauthenticated denial of service). The static handler now returns
  `400`, and every request handler is wrapped so no synchronous error can take
  the process down.

### Hardened
- `POST /api/push/subscribe` rejects non-`https` endpoints (SSRF hardening).
- Security response headers on every response (`Content-Security-Policy`,
  `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`).
- A prominent startup warning when bound to a non-loopback address without
  `ACCESS_TOKEN`.
- Caps on sessions (`MAX_SESSIONS`, default 200) and stored push subscriptions
  to bound memory.
- A concurrency cap (`MAX_INFLIGHT`, default 8) on in-flight agent turns;
  `/api/ask` returns `429` past it, so a client can't exhaust the host.

## [0.2.0] - 2026-06-13

The "type or speak, any agent, anywhere" release.

### Added
- **Multiple agents** — Claude Code, Codex, and Antigravity backends via a
  pluggable adapter layer.
- **Multiple sessions** — run conversations in parallel, switch, rename, and
  delete them; each keeps its own agent, project directory, mode, and transcript.
- **Type or speak** — a Claude-Code-like chat with a text composer alongside the
  mic; replies render with code blocks and a copy button.
- **Autonomy modes** — per-session approval/sandbox levels (`ask` → full-auto)
  mapped to each agent's CLI flags.
- **Local or cloud runner** — sessions run the agent locally or proxy to a
  `CLOUD_RUNNER_URL`; a reference runner ships in `examples/cloud-runner/`.
- **Eyes-free extras** — audio cues (earcons), quick-command chips, voice-friendly
  concise replies, configurable TTS voice/rate, and an agent activity trail.
- **Notifications** — Web Notifications when a backgrounded turn finishes or the
  agent asks a question.
- **Installable PWA** — manifest, icon, and a service worker (app-shell cache +
  notification handling).
- **Startup QR code** — scan to open the phone URL, with optional `?token=` auth.
- **Stop control** — cancel an in-progress request and speech.
- **Themes & preferences** — light/dark/system theme and persisted preferences.
- **Favorites** — one-tap session start for frequent projects.
- **Optional session persistence** — restore sessions across restarts with
  `SESSIONS_FILE`.
- **Health endpoint** — `GET /api/health`.
- **Tests & CI** — a zero-dependency `node:test` suite and a CI workflow
  (self-hosted runner).
- **Docs** — architecture, configuration, and security guides.

### Notes
- The Claude backend is fully implemented and tested; Codex and Antigravity are
  best-effort (verify on a machine with those CLIs). Their resume is opt-in via
  `CODEX_CONTINUE_ARGS` / `AGY_CONTINUE_ARGS`.
- True OS push when the app is fully closed (Web Push + VAPID) is not yet
  implemented.

## [0.1.0]

- Initial voicebridge: browser Web Speech (STT/TTS) + a zero-dependency Node
  bridge that streams the Claude Code CLI's replies back to the phone.
