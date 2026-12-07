# Launch checklist

How VoiceBridge gets found. Last checked: 2026-12-07.

## Positioning

One line, used everywhere (repo description, site title, posts):

> Voice mode for your coding agent, from your phone.

The difference from other voice modes is **away from the desk**: the phone,
any of six agents, several sessions in parallel. Desktop voice modes need the
computer's microphone and usually work with one agent.

## Repository settings (owner, in GitHub settings)

- **Description:** `Voice mode for Claude Code, Codex, Gemini CLI and Ollama, from your phone: spoken progress, short summaries, stop and redirect by voice.`
- **Topics to add:** `voice-mode`, `claude-code-voice`, `voice-coding`, `narrator` (GitHub allows 20; the repo has 15).
- **Social preview:** `docs/social-preview.png` (check it is uploaded).

## Lists and directories

None of these lists VoiceBridge or VoiceMode yet (checked 2026-12-07).

| List | Stars | How to submit |
| --- | --- | --- |
| [hesreallyhim/awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code) | ~59.5k | **Only** through the web UI issue form; other routes risk a temporary ban. The maintainer prefers projects that already have users. |
| [rohitg00/awesome-claude-code-toolkit](https://github.com/rohitg00/awesome-claude-code-toolkit) | ~2.9k | Read its CONTRIBUTING first. |
| [ai-for-developers/awesome-ai-coding-tools](https://github.com/ai-for-developers/awesome-ai-coding-tools) | ~2.3k | Read its CONTRIBUTING first. |
| [karanb192/awesome-claude-code-mods](https://github.com/karanb192/awesome-claude-code-mods) | ~1.1k | Read its CONTRIBUTING first. |
| [jqueryscript/awesome-claude-code](https://github.com/jqueryscript/awesome-claude-code) | ~0.6k | Read its CONTRIBUTING first. |

## Posts (one each, with a 30–60 s demo video)

- **Show HN:** "Show HN: VoiceBridge – voice mode for Claude Code and Codex, from your phone".
- **r/ClaudeAI** (and any Claude Code subreddit, check it exists): the demo video, the treadmill/cooking use case.
- **X:** the same video, tagging the agents it supports.

The video does most of the work: walk away from the desk, ask for a change,
hear the progress update and the summary, say "read the full answer".

## Still missing

- A demo video or GIF at the top of the README (the competitor's README opens with one).
- Tool approvals are one tap only; they cannot be given by voice yet. If voice
  approvals are added, keep `rm`, `sudo` and force-push tap-only. Antigravity's
  voice mode does the same.
