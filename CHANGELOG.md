# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.0.11] - 2026-12-25

Fixes the remaining model-discovery and registry edge cases found after 3.0.10.

### Fixed

- **Pi endpoint selection follows the effective model configuration.** Explicit model endpoints win over explicit provider endpoints, same-id catalog model endpoints win over catalog provider and built-in defaults, and installs without `models.json` keep the same precedence. Unknown or endpointless providers never fall back to OpenAI.
- **OpenCode distinguishes disabled models from missing configuration.** An explicitly empty selection stays empty through the registry, while absent or `null` model configuration keeps presets; mixed-source imports are order-independent and rescans do not restore deliberately cleared models.
- **Registry refreshes preserve manual and other-source models.** Same-endpoint imports merge consistently in either order without deleting existing model choices.
- **Retired MiMo V2.5 presets are removed.** Remaining test file writes handle failures explicitly.

## [3.0.10] - 2026-12-25

Hardens model discovery and registry refreshes across Pi, OpenCode, Codex and MiMo.

### Fixed

- **Pi partial overrides and mixed configurations import correctly.** Built-in providers inherit missing API/endpoint fields without overriding explicit settings; unknown providers without an endpoint are skipped instead of being sent to OpenAI. Z.ai uses Pi's coding endpoint.
- **OpenCode protocol and model selection follow 2.x definitions.** Explicit Chat and Responses packages win over host heuristics, Anthropic-compatible providers use the Anthropic protocol, and disabled or non-chat models stay out of imports.
- **Codex catalogs enrich the real ChatGPT/OpenAI provider without creating orphans.** Catalog-only drafts apply after credential-bearing drafts regardless of source order, and configured models never fall back to unrelated gateways.
- **Registry refreshes preserve user choices.** Manual model metadata is authoritative, disabled models are not restored by preset refreshes, and first imports seed only the source's enabled model selection.
- **MiMo accepts only documented endpoints.** Exact OpenAI-compatible API and Token Plan URLs are allowed; rejected URLs are validated without echoing embedded credentials.

## [3.0.9] - 2026-12-25

Model discovery now follows the latest Pi, Codex, OpenCode and MiMo CLI formats.

### Fixed

- **Pi installs without `models.json` import correctly.** Catalog providers, login keys and default settings are read from `models-store.json` and `auth.json`, using built-in endpoints only where Pi's provider id is known.
- **Codex's fetched model catalog is imported dynamically.** Listed, API-supported models from `models_cache.json` carry only the context window and reasoning levels the cache states; hidden models and guessed limits stay out.
- **OpenCode 2.x configs are detected.** `providers`, `settings`, environment-key lists, runtime packages, `modelID` overrides and JSONC configs are supported while legacy `provider`/`options`/`npm` configs keep working.
- **MiMo Code credentials import safely.** `auth.json` is detected under XDG data paths, `MIMO_API_KEY` takes precedence, non-API credentials are skipped, and only HTTPS `xiaomimimo.com` endpoints are accepted.
- **Manual models survive re-imports.** Refreshing an existing provider preserves hand-added models and their precedence; test environment variables are restored even when assertions fail.

## [3.0.8] - 2026-12-24

A production-grade UI/UX polish pass across the console, hub, models, modals and design primitives.

### Fixed

- **Skills selected when creating or assigning a task now reach the model.** Picking a skill used to insert only a "load the skill" sentence; the SKILL.md body was never attached. Both modals now inline the skill context exactly like the console does, and switching presets no longer wipes the task you typed.
- **The command palette no longer fires actions while typing CJK.** Confirming an IME candidate used to run the highlighted command; all pickers now ignore composition keystrokes.
- **Transcript search and scroll behave.** A zero-match search shows a clear empty message instead of a blank transcript, closing search returns focus to its button, "Show earlier" no longer yanks the reader to the bottom when new output streams in, and filter counts match what each filter shows.
- **Message rendering is honest and localized.** Ordered lists lost their stray `·` markers, the token chip rounds like the timeline (999k, not `1000.0k`), risk/verdict chips are localized with proper tones, and long tool lines stop overflowing narrow windows.
- **Modals stop occluding their content.** The footer bar is opaque with a proper rule, header and body gutters align, and the skill/file buttons in the assign-task form moved out of the textarea's way.
- **English plurals and terminology are consistent.** "2 restored pairs need…", "1 model", "1 week ago"; the hub's Finished group matches the Finished stat card; zh navigation terms agree.
- **Failure states are distinct from empty states.** The models list, activity feed and insights leaderboard each show a retryable error instead of pretending there is no data; deleting a stored account asks for confirmation first.
- **Keyboard and screen-reader semantics across pickers, sections and the palette.** `aria-selected` reflects the chosen value, `aria-expanded` reflects popup state, disabled controls can link an explanation, and the shortcuts sheet no longer renders `⌘⌘B`.

## [3.0.7] - 2026-12-22

### Fixed

- **Imported MiniMax M4 stays in the model picker (#19).** When an imported agent config advertises MiniMax-M4 alongside M3 or M3.1-Flash, the picker no longer filters the M4 row out. It keeps the Flash-first order and treats an imported M4 as a current model, so legacy rows (M2.7, Text-01) are dropped once M4 is the only current choice. Preset, discovered and hand-added models are untouched.

## [3.0.6] - 2026-11-26

An accessibility, keyboard and rendering pass over the shell, pickers, dialogs and console.

### Fixed

- **Every picker is keyboard- and screen-reader-navigable.** The model, branch and skill menus are comboboxes now: arrows, Home and End move the highlight, Enter picks it, Tab closes the menu from its trigger and Escape returns focus there. Rows are no longer Tab stops, disabled rows are skipped, and the highlighted option stays scrolled into view.
- **Dialogs hand focus back the way it came.** Focus returns to whatever opened a dialog — including dialogs the caller unmounts instead of closing — a marked primary field wins over the first control on open, the confirmation message names the dialog, the close button is labelled in the app's language, and Tab inside a picker portaled to `<body>` is left to that menu rather than the dialog's trap.
- **The language menu behaves like a menu.** It opens on the language in use, wraps on arrows/Home/End with a roving tab stop, restores the toggle on close, and drives `<html lang>` so screen readers and WebKit glyph selection follow the language.
- **Statuses and errors reach assistive tech.** Toasts are a live region (errors assertively), pause on hover and keep errors twice as long; run status changes, failed checks and tool-step states carry screen-reader text; the transcript is a named, keyboard-scrollable log; and form errors are alerts.
- **Timelines and reports are localized.** Event labels, copy and export errors follow the interface language, and the `──` rules in headings are decoration, not part of their accessible name.
- **Workspace paths read consistently.** Pairs running in per-task worktrees group under their repository on the hub, and paths elide the home directory and keep their informative tail instead of the full absolute path.
- **Contrast and focus hold in both themes.** The faint text tier clears AA on every surface it sits on, linen's role and state tones were darkened to pass on their chips, chip tints share one token, focus rings inside scrolling rows draw inset, the toast sits on an opaque surface, and Markdown headings no longer compete with the app's outline.

### Changed

- **Streaming state no longer re-renders the whole UI.** Unchanged messages and file lists keep their objects across state events (`reuseById`/`reuseList`), the hub memoizes its cards and grouping, and the menu and shortcut listeners bind once and read the latest state instead of re-subscribing on every event.
- **Smaller fixes around the shell.** The chrome keeps the version and byline on the home sections and gives a pair its own row, the shell announces its badge counts, hub pair actions are named after their pair, the iteration progress bar reports its value text, the update progress bar animates by transform, and the running step glyph no longer reads as a rotation control.

## [3.0.5] - 2026-11-23

### Fixed

- **OpenCode Go works again (#17, #18).** Sign-in fetches Go's live model catalog (Chat Completions models only) instead of the stale 2-model preset, maps each model's reasoning efforts, default effort and context/output limits into the picker, and validates the key (HTTP 401 is refused at sign-in). Every Go request now sends `x-opencode-session` from the conversation's cache key, and models without reasoning efforts no longer crash the model picker.

## [3.0.4] - 2026-11-14

### Fixed

- **Restoring or reloading a pair no longer rewinds live work.** Backend state wins over stale renderer snapshots, crash recovery keeps the selected endpoint, conversation and run position, and an unreadable snapshot is quarantined without hiding healthy pairs.
- **Failed turns recover without corrupting the conversation.** Retry and cooldown waits are cancellable, spent quotas do not throttle unrelated calls, context overflow pauses with compacted history, and tool-call history stays replayable. Backup-model usage is attributed to the endpoint that actually answered.
- **Completion requires verifiable work.** Empty diffs, missing review evidence, and checks that time out, fail to start or exit unknown can no longer pass acceptance. The Mentor must provide explicit confidence, and its parsed checklist reaches the Executor.
- **Run changes preserve workspace work and accurate diffs.** Each run keeps a fixed Git baseline, stale monitor samples cannot overwrite a new run, replacement worktrees are created before old ones are removed, and a stop timeout pauses instead of deleting the workspace. Rescue cleanup only removes branches already contained elsewhere.
- **Console controls and token usage stay consistent.** Control commands are locked per pair with state-event fallback, handoffs remain visible and bounded, token fields merge without stale values, snapshot and diff failures surface in the UI, and file diffs use the run baseline.

## [3.0.3] - 2026-11-14

### Fixed

- **An empty model picker left users without a next step.** It now links to Models, where existing agent configurations can be scanned and imported or endpoints added manually.

## [3.0.2] - 2026-11-13

A UI quality pass from a full accessibility, performance, theming and responsive audit (17/20, up from 11/20).

### Fixed

- **The Create Pair footer covered the ROLES endpoint lists.** The dialog had two nested scroll regions and a sticky footer, so the last endpoint rows slid underneath it and could not be reached. The form is height-bounded with a single scroll region and an in-flow footer now, matching the Assign Task dialog.
- **Small text failed contrast.** The faint text tier sat near 3:1 and was used for 10–12px hints and placeholders; it renders near 4.9:1 in both themes now.
- **The command palette trapped nothing.** Tab escaped to the background and focus was never restored; it traps, restores and respects IME composition like the other dialogs.
- **Selection state was invisible to assistive tech.** The progress bar, recent-model rows, effort buttons and preset tooltip expose roles and states now, and every search field has a label in all four locales.
- **Dropdowns clipped inside modal scroll containers.** Picker menus portal to the body with flip-up placement and viewport caps.
- **Hover-only controls hid from touch and keyboard.** Pair actions and info popovers appear on focus and where hover does not exist.

### Changed

- **One footer and one toggle row for every modal.** `ModalFooter` and `ToggleRow` replace the three hand-rolled footer and row variants.
- **The transcript renders the last 100 messages** with a "show earlier" control instead of mounting the whole run, and row animations no longer force layout.
- **The run report follows the app theme** instead of guessing from the OS, with its palette recompiled from the app tokens.
- **Native scrollbars and form controls follow the theme**, and motion (spinner, caret, splash, updater) stills under reduced motion.

A new mark and app icon from the killi family, a boot splash that goes away when it has faded, and search-facing descriptions that match 3.0.

### Changed

- **A new brand mark and app icon.** The mark is two tiles side by side with a check on each, a coral stick and a gold spark, in the palette killi, kil and kiled share. It replaces the robots-and-coffee artwork in the boot splash, the empty hub and the Create Pair header, and the app icon is the same drawing on a navy field — one icon for light and dark.
- **The launch animation draws the pair.** The Mentor's tile lands and its check draws, then the Executor's, the stick rises and the spark pops, all within the 700 ms the splash is guaranteed to stay up. Reduced motion shows the finished mark.
- **The READMEs are rewritten in all four languages**, with screenshots taken from the app itself.

### Fixed

- **The boot splash never unmounted.** Starting the fade cancelled the timer that was meant to remove it, so the splash stayed on top of the app as a transparent overlay with its mark still animating underneath. It is removed once it has faded.
- **Links to Pair Code led nowhere.** The READMEs and `llms.txt` pointed at a repository that no longer exists; they point at the npm package now, and the Website link goes to The Pair's own page instead of the app directory.
- **`llms.txt` and the JSON-LD files still described 2.x.** They listed ten provider CLIs, two of them removed in 3.0, and a version from months ago. They describe the direct-endpoint app now: any model endpoint, four wire protocols, no agent CLI to install.

## [3.0.0] - 2026-11-11

Pairs talk to model endpoints directly instead of spawning agent CLIs, and a Models section is where credentials now live.

### Changed

- **Every turn is made by the app itself.** A pair connects straight to the model endpoint over HTTPS — no agent CLI is spawned, so nothing has to be installed or signed in outside the app. You pick an endpoint, a model and a reasoning effort; the pair keeps the model id and its effort, and the endpoint and credential are resolved when a turn starts.
- **A Models section in the left rail.** It lists every endpoint the app can reach with its accounts and models, and it is where you add a key, import the configuration another agent already has (kimi, pi, omp, opencode, codex, claude, gemini, killi) or sign in with a ChatGPT, Command Code, OpenCode Go or Muse Code subscription. Endpoints with no usable credential are listed too, with the state that blocks them.
- **The Executor runs its own tools.** read / grep / glob / write / edit / bash (+ todo_write) execute inside the app and are gated per role — the Mentor stays read-only.
- **The model picker is endpoint-first.** Step one is the endpoint that runs the model, step two the model, step three the reasoning effort. An endpoint you have no credential for is shown with its state instead of hidden.
- **The inspector reports usage instead of machine load.** Its usage section shows tokens per turn and per run, an estimated cost, the number of requests and the last output.

### Removed

- **Aider and Kiro support.** Neither has a channel any more; they are not part of the registry.
- **Per-agent CPU and memory monitoring.** The token and cost figures above replace it.

### Fixed

- **A Command Code or Responses endpoint could not answer at all.** The transport refused Command Code's `application/x-ndjson` replies as "not an event stream", so every turn on that gateway failed before it started; its bare-JSON-per-line stream is read now. A Codex `[model_providers.*]` entry is a Responses endpoint whichever way its `wire_api` is spelled, and Kimi's own `type = "kimi"` providers are importable instead of skipped as "account login".
- **A token that was refreshed once could never be used again.** The rotated refresh token was never written back, so the next sign-in spent the spent one and the flow gave up for good. It is persisted now, and a failed refresh keeps the client registration instead of forcing a new one.
- **An account that hit a 401 stayed expired forever.** The status was recomputed from the secret it had just been replaced with, so re-signing in never cleared it. Expiry is now honoured, pasting a key onto an OAuth account makes it ready, and a credential that flips between a live variable and a key keeps one account instead of two.
- **The Models badge was always zero until you opened Models.** The store behind it only loaded when the section mounted; it loads at startup now.
- **A model change did not reach the run in progress.** `pair_update_models` rewrote the stored id but left the resolved selection in place, so resuming kept talking to the old endpoint. The changed role's selection is dropped and resolved again.
- **A model id that a gateway lists was refused.** The vendor hint excluded any endpoint that was not named for that vendor, so an `ANTHROPIC_BASE_URL` proxy or OpenRouter could not serve a `claude-*` id even though it listed it. An endpoint that lists the id wins now.
- **A model could not be picked on a gateway at all.** The same hint made `pair_create` roll back with "The mentor has no model selected" and re-picking never helped.
- **The reasoning effort you picked was never sent.** The pair's per-role effort was persisted and shown in the picker but never reached the request; the route default was sent instead.
- **Streaming a reply re-sent the whole pair state once per token.** A 4k-token answer serialized the full state 4,000 times over IPC. Activity and reasoning updates are paced now, and the state a turn ends with is still published.
- **A torn tool call poisoned every later turn of that run.** Arguments cut mid-stream were stored verbatim and replayed as invalid JSON, which every API rejects permanently. They are repaired before they are stored, and a failed attempt's partial output is discarded rather than counted twice.
- **A huge repetition count in a search pattern could exhaust memory.** `a{100000000}` compiled to 100M instructions (~4 GB) before any matching ran; the compiler refuses a count it cannot honour now.
- **A path that is not a regular file could hang a turn forever.** `read`/`edit` blocked on a FIFO with no timeout and no way to cancel. The file work runs off the async worker now, and writes go through a temp file so a failed write leaves the original whole.
- **The mentor's review could hang on a long reply.** Every balanced `{…}` in it was parsed; the scan is linear now and bounded.
- **The import wizard reported the wrong endpoint for a Codex gateway and dropped Kimi's own providers.** Codex has one wire protocol (Responses), so its custom gateways no longer post to `/chat/completions`; Kimi's `type = "kimi"` is Moonshot's OpenAI-compatible interface and imports with a key.
- **API keys exported in a shell profile were invisible.** A GUI launch inherits no profile, so every env-backed account read as unset and its turn failed with "not set in this shell". The login shell's whole environment is captured at startup now.
- **A key imported from another agent could panic the Models section.** Secrets were masked by byte offsets, which is not a character boundary for a non-ASCII key; and an endpoint whose URL normalises to nothing panicked inside a Tauri command.
- **The Model picker forgot the model you had just picked.** Switching endpoint and back landed on an older recent model; the recent list is live now.
- **A sign-in that failed left its state behind.** Closing the dialog and reopening it showed the stale error with the service still selected, so three of four buttons stayed disabled. The flow resets on open.
- **A base URL you typed with no scheme was accepted.** The add-provider form refuses anything without a host, and an unusable one comes back as a message instead of a panic.
- **Assigning a task could destroy the transcript.** A failed start cleared the run's messages before it knew the models resolved; both selections are resolved first now, and a pair that cannot be resumed comes back paused with the reason instead of dead.
- **Reloading the pair list mid-run rewinded a live pair.** Its turn cancelled itself and the pair hung with nothing running. A pair that is live here is never overwritten from disk.
- **Usage was counted twice for a turn.** The console hides the duplicate turn card but the inspector summed both copies; tokens, cost and request counts now match the transcript.
- **Two cognitive events in the same millisecond shared an id**, producing duplicate React keys in the timeline; ids carry a per-role sequence now.
- **A glob whose star components explode no longer hangs**, and a repetition count above what the matcher can honour is refused instead of allocating.

## [2.14.1] - 2026-11-08

A Create Pair dialog that leads with the new logo, and commit/push moved to the top of the changed-files list.

### Changed

- **The Create Pair dialog leads with the logo.** The brand mark — two agents, a `</>` and a cup of coffee — now sits in the dialog header next to the wordmark and the tagline, the same lockup the boot splash and the empty hub use.
- **The form reads as three rules instead of three headed blocks.** Task, Workspace and Roles are now terse headings with a hairline; the one-line explainer under each heading is gone, and the sections no longer repeat themselves.
- **Required fields carry an accent asterisk.** Name, Directory and the task specification are marked with an amber `*` (hover it for the word), instead of printing "Required" three times.
- **Commit and push moved to the top of the changed files.** The commit box and the push button are the first thing in the Modified Files section, with the branch they act on named in the section header — no branch picker, they always work on the current one.
- **A commit no longer needs a message.** Leave the box empty and the pair commits with a generated subject (`the-pair: commit 3 files`); type one to override it. The subject is machine-generated, so it stays in English whatever the interface language is.

### Fixed

- **The logo's `</>` could vanish.** It was an SVG text node, so it depended on the font's metrics and could disappear or drift when the mark was scaled or cropped. It is drawn as vector paths now and renders identically everywhere.
- **The logo's animations pivoted around the wrong point.** The float, blink and pulse animations resolved their transform origin against the artwork's own bounding box, so the eyes and the code symbol moved off their marks. They pivot on their centre again.
- **The Create Pair button could sit outside the dialog.** On a short window the form was taller than the card and the submit button was clipped below it; the footer now rides the bottom of the scroll area and stays reachable.
- **Committing twice could fail with "Nothing to commit".** The changed-file list only refreshes while a pair runs, so the second click hit a tree that was already clean. The commit controls now wait for a fresh list.
- **Pushing during a commit could report the wrong thing.** Push and commit now exclude each other, so a green "Pushed" can no longer mean the previous commit.
- **The branch chip promised a push that was not there.** It only names the branch now, and it disappears when the workspace has no Git tracking.

## [2.14.0] - 2026-11-08

A reshaped Create Pair dialog, and an update toast that no longer covers the app chrome.

### Changed

- **Create New Pair is grouped into three sections** — Task (preset, task specification), Workspace (name, directory, worktree isolation) and Roles (the two model pickers, the plan gate). Each section carries a one-line explainer, so the form reads top to bottom as "what to do, where to do it, who does it".
- **Required fields are marked.** Name, Directory and the task specification say so next to their label, instead of the browser rejecting the submit with no explanation.
- **Errors explain the next step.** A failed model load names the likely cause (the provider CLI is not installed or not signed in) and offers a Retry button; a failed create says that nothing was created and points at the fields to fix.
- **The update toast moved below the app chrome.** It used to sit on top of the top-right icon buttons and the update button, covering them. It now clears the chrome bar, wraps long messages and announces itself politely.

### Fixed

- **Untranslated text in the create-pair and picker dialogs.** The branch picker, the skill picker and the preset details spoke hardcoded English in every language; they now read from the locale files (English, 简体中文, 日本語, 한국어).
- **A failed update check reported a bare English error.** The toast and the update dialog now say what failed in the user's language and keep the backend's raw reason as the detail; the check button's tooltip always carries that reason.
- **Switching the language could cancel a pending update.** The update check now reads its copy without re-running its effect, so a locale switch no longer releases the download it had already found.

## [2.13.8] - 2026-11-08

Two-step model picker and a clearer, fully localized pair conversation.

### Changed

- **Pick the agent first, then its model.** Each role's picker now shows the installed agent CLIs as a row of app icons; choosing one lists only that agent's models, each prefixed with its vendor's mark (Claude, OpenAI, Gemini, DeepSeek, Qwen, GLM, Kimi, MiniMax, …). Switching agent restores the model you last used with it for that role, so the saved selection always belongs to the agent shown. Search covers the active agent; the Recent row still spans all agents. Aider has no published mark and shows a monogram.
- **The console header shows the pair's real status** ("Awaiting Human Review", "Executing", "Paused", …) instead of SYSTEM ONLINE/IDLE, which read "idle" while a plan waited for approval.
- **Acceptance cards use words instead of raw values**: "Changes needed", "Low risk", "Next: another iteration", "1/2 checks passed".
- **Clearer conversation wording.** The task banner reads "Task" (was MISSION SPECS), your messages are labelled "You" (was HUMAN), acceptance messages are always labelled acceptance, the collapse marker names what it hides ("+ 1 earlier Mentor message from this iteration not shown"), and an empty transcript says what happens next.

### Fixed

- **Untranslated conversation text in 简体中文, 日本語 and 한국어.** Message type tags, iteration labels, acceptance headings and the Mentor/Executor block labels were hardcoded English.
- **"Show N earlier steps" used the singular for every count.** The pluralization key used a suffix the current i18n library ignores.

## [2.13.7] - 2026-11-05

Docs-only provider audit across all ten agent CLIs (opencode 2.2.5, codex 0.166.0, claude 2.1.316, agy 1.5.0, kimi-code 2.5.1, pi 1.5.0, kiro-cli 3.0.0, aider 0.86.2, grok 1.0.70, muse 1.4.13). Six needed no changes; four fixes below.

### Fixed

- **An MDM-disabled OpenCode `plan` agent is detected again.** The managed-preferences plist is XML or binary, never JSON, so the old JSON check never matched and a real MDM `plan` disable was missed; the probe now byte-scans the plist. Also corrected the macOS system config dir (upstream reads only `/Library/Application Support/opencode`).
- **Codex counts as logged in when credentials live in the OS keyring.** Detection previously required `~/.codex/auth.json`; it now also trusts `codex login status` (exit 0 = logged in), with the file check kept as fallback.
- **Muse contributor models no longer offer the `max` reasoning effort.** Meta's docs state `max` is not available with `muse-spark-1.3-contributor`, and since CLI 1.1.1 a forced `max` is sent as-is and rejected by the provider, failing the turn.
- **Claude's effort picker offers `ultracode` for uncatalogued models.** The CLI reference lists it alongside the ladder (xhigh effort with the ultracode workflow, v2.1.203+).

## [2.13.6] - 2026-11-02

Provider interface audit across all ten agent CLIs, re-verified against current releases (opencode 2.2.5, codex 0.166.0, claude 2.1.316, agy 1.4.12, kimi-code 2.4.1, pi 1.5.0, kiro-cli 2.37.1, aider 0.86.2, grok 1.0.70, muse 1.4.14). Nine needed no behavior changes; one fix below.

### Fixed

- **An MDM-disabled OpenCode `plan` agent can no longer be overruled by project config.** OpenCode's managed layer (system dirs + MDM plist) loads last so it overrides everything; the `plan`-disable probe now checks it last. Also added the host-wide managed-preferences plist, which a present per-user plist masks rather than merges with.

## [2.13.5] - 2026-10-31

No code changes. The MiniMax model-picker fix merged in [#16](https://github.com/timwuhaotian/the-pair/pull/16) shipped with 2.13.3 and is in every build since, but it was missing from the 2.13.3 and 2.13.4 release notes; this release documents it.

### Fixed

- **The model picker only offers current MiniMax text models.** MiniMax M3.1 Flash and MiniMax M3 are listed first, and stale MiniMax text ids (older `text-01` lines) are no longer offered as choices — they remain as fallbacks when no current MiniMax text model is detected, while saved selections and recent-model history keep resolving against the full catalog.
- **Flash models no longer advertise an unsupported reasoning variant.** MiniMax M3.1 Flash (including the `-free` and `:free` gateway routes) has no "disabled" effort level, so the effort control stays hidden for it; the OpenCode command still carries the model id, the resumed session and the prompt unchanged.

## [2.13.4] - 2026-10-31

Deep repository cleanup. No application behavior changes — every test suite and the headless e2e run pass unchanged.

### Removed

- **~85 MB of dead repository weight.** Unreferenced marketing assets (`deck.mp4` / `deck.pdf` / `deck-simple.pdf`, `onepager.png`), the one-off launch-film source project (`film/`), the discarded logo-variant exploration, and its generator script (`build:logos`) — the shipped icon chain (`app-icon-*.svg` → `src-tauri/icons/`) is untouched.
- **Historical planning artifacts.** `docs/plans/`, `docs/roadmap/` (v1.4→v2.0, long shipped), `docs/superpowers/`, `.superpowers/`, and `.opencode/plans/`.
- **Dead code and config.** Unreachable renderer modules (`PairListGroup`, `onboardingLayout`, template assets), the unreferenced `scripts/screenshots.mts`, the Electron-era `dev-app-update.yml`, unused Rust dependencies (`base64`, `tauri-plugin-log`), and the empty macOS entitlements plist plus its config reference (an empty plist is identical to no entitlements).

### Fixed

- **Docs now match the code.** AGENTS.md module/component tables completed against the actual tree, stale hardcoded version removed; CLAUDE.md test-layer description updated (`test:ui` exists); README (all four languages) and llms.txt corrected on iteration limits (unbounded by default), stall thresholds (120 s / 600 s), and the nonexistent `.pair/runtime/` path; SECURITY.md supported versions 1.x → 2.x; `.env.example` rewritten from Electron signing vars to the Tauri ones CI actually uses.

## [2.13.3] - 2026-10-29

Provider interface audit across all ten agent CLIs. Eight needed no changes; three fixes below.

### Fixed

- **Muse Code token usage is now reported.** `muse exec --json` emits a `run.usage` envelope per run (verified on 1.4.11); its per-model `input_tokens` / `output_tokens` now feed token counts and cross-run insights instead of staying hidden.
- **Pi aborted runs keep their error.** Since Pi 1.1.0 `agent_settled` carries `aborted`; an aborted run no longer wipes a preceding failed-run error, which previously could end a turn with neither error nor answer.
- **Aider auth detection covers more providers.** `XAI_API_KEY`, `COHERE_API_KEY`, `MISTRAL_API_KEY` and `GROQ_API_KEY` now count as authenticated, since aider routes through litellm to those providers.

## [2.13.2] - 2026-10-22

Provider interface re-verification. The four agent CLIs touched since the last release were re-checked against their current releases; every flag surface The Pair depends on is unchanged, so no behavior changes — only the recorded verification notes move forward.

### Changed

- **Claude Code re-verified against 2.1.308.** The `--effort <low|medium|high|xhigh|max>` surface and the `auto`→`manual` permission-downgrade guard (which accepts both spellings) are unchanged.
- **Kimi Code re-verified against 2.3.0.** `-p` / `--output-format stream-json` / `--session` / `--model` are unchanged, and the stream still carries no token usage.
- **Kiro CLI re-verified against 2.33.1.** The V2 pin and the mentor refusal path are unchanged. Headless `--output-format stream-json` now emits the run's ACP events as JSON Lines, but that schema is still unparsed, so the plain-text transport is kept.
- **Muse Code re-verified against 1.4.11.** `exec --json` and the effort vocabulary are unchanged.

## [2.13.1] - 2026-10-20

Check for Updates now tells you what it is doing, and an installed update asks before it restarts the app.

### Fixed

- **Check for Updates gives feedback.** Choosing Check for Updates (menu, toolbar or command palette) opens the update dialog right away: a spinner while checking, then "You're up to date", the release notes of a new version, or the reason the check failed. The startup check stays silent unless it finds an update.
- **Live download and install progress.** While updating, the dialog shows a smoothly filling bar with percent and megabytes downloaded, then an installing state, with Download → Install → Restart steps marking where it is.
- **Restart only when you say so.** Once the update is installed the dialog asks to restart: Restart now switches to the new version, Later keeps working on the current one and the new version opens on the next launch. Until then the toolbar offers "Restart to update" and Check for Updates brings the prompt back instead of downloading again.

## [2.13.0] - 2026-10-20

Bottom-pinned composer and a UI consistency pass. The task input now lives at the bottom of the pair console like a chat, the model picker shows one row per model no matter how many CLIs or gateways can run it, and the hub, console, inspector and dialogs share one set of primitives and recipes.

### Added

- **Bottom-pinned task input.** The task input and plan-review bar are docked at the bottom of the pair console, and the transcript re-pins to the latest message on resize unless you have scrolled up to read. Archived runs keep their return-to-review button in the dock.
- **Shared UI primitives.** New `IconButton` and `Chip` primitives plus shared recipes for inputs, labels, kbd hints, popovers, menu rows, callouts, group headers and z-layers. `GlassButton` gains an `xs` size and keeps its explanatory tooltip when disabled.

### Changed

- **Hub, palette and dialogs unified.** Pair cards no longer nest buttons — their actions are keyboard-reachable icon buttons revealed on hover or focus. The update notification and confirm dialog sit on `GlassModal` (focus trap, Cancel-then-confirm footer), the command palette gets a dim backdrop, and the language menu closes on Escape.
- **Forms and pickers.** Model, branch and skill pickers share one popover surface, row style, group headers and loading/empty states with listbox semantics; form labels are bound to their inputs.
- **Console polish.** One Retry button when a pair errors, a shared back-to-live control for console and task history, a neutral idle composer prompt (amber is reserved for running), role-colored running spinner, verdict-colored acceptance tags, and no text below 10px. Previously hard-coded English in the token tooltip, timeline actions and diff loading is now translated (en, zh, ja, ko).

### Fixed

- **One model, one picker row.** Models are keyed on the vendor read from the slug, so e.g. Claude Sonnet 4.5 offered by Claude Code, Kiro, Pi, Aider and OpenCode gateways is a single row instead of several differently named ones. The row takes its name from a native CLI before any gateway ("Grok 4.6", not `grok-4.6`), bare slugs are prettified, two gateways of one CLI stay separate routes, and Pi routes are labelled by provider.
- **@file and /skill popovers.** They flip upward when there is no room below (measured by rendered height, not the max-height cap), keep the keyboard-selected row in view, and open only on an `@` that starts a token — an email address no longer opens an empty "no files match" box, and loading or failed listings show their own hint.
- **Missing tints and outlines.** State, role and surface colors were never registered in the Tailwind theme, so tinted warning/error banners rendered untinted and the active search match had no outline. Card surfaces moved into `@layer components` so utility classes can override them.
- **Focus and tooltips.** The primary button's focus ring is visible again (it had been drawn in its own fill color), and a pair card's spec tooltip is reachable again.

## [2.12.1] - 2026-10-19

Provider interface audit patch: all ten agent CLIs re-checked against their latest releases (opencode 2.0.32, codex-cli 0.163.0, claude 2.1.302, agy 1.4.2, kimi 2.2.0, pi 1.3.0, grok 1.0.62, kiro-cli 2.32.0, aider 0.86.2, Muse 1.4.10). No flag renames or event-schema breaks — every breaking-drift candidate was verified against the installed CLI or its bundled docs; the fixes below close silent-degradation paths the audit found.

### Fixed

- **OpenCode ran in whatever `$PWD` said.** OpenCode 2.x roots a run at `$PWD` before falling back to the real cwd (`process.chdir(root)`), so a stale `PWD` inherited from the app's launcher made turns execute in another tree. Every provider child now spawns with `PWD` pinned to the pair's directory.
- **OpenCode stale sessions silently restarted empty.** Since opencode 2.x, `--session <unknown id>` no longer errors — it creates a fresh empty session under that id while every event still echoes it, so a restored pair whose session was deleted kept "resuming" a context-free ghost. Resumed turns now validate the id against `opencode session list` and start a real new session (one turn loses context, loudly) instead.
- **OpenCode executor permissions.** Executor turns pass `--auto` (auto-approve whatever is not explicitly denied): since opencode 2.0.15 a headless turn hitting a built-in `ask` rule (external directories, `*.env*` reads) still exits 0 while the action is rejected — the turn looked successful but the work never ran. Deny rules still apply, and the mentor never gets the flag.
- **OpenCode token accounting.** Fractional token counts (legal in 2.x's `Schema.Finite` token schema) no longer drop the whole step, and `length`/`content-filter` stops now close a turn's usage as final instead of leaving it pinned at "live". The `plan`-agent probe also reads the system/MDM config locations opencode 2.x added (`/Library/Application Support/opencode`, `/etc/opencode`, managed preferences).
- **Grok mentor could reach MCP write tools.** `--tools read_file,grep,list_dir` never removed MCP tools — Grok's own headless guide keeps "always-on MCP meta-tools" available unless denied — so a configured MCP server gave the read-only mentor write access. Mentor turns now also pass `--deny MCPTool(*)`, which applies on top of `--always-approve`. Turns pass `--no-auto-update` per xAI's scripting guidance, and the model picker reads the live `grok models` catalog instead of the hardcoded pair (which remains the offline fallback).
- **Kiro V3 default guard.** AWS ships CLI 3.0 with V3 as the default engine at the end of October; if that release drops the V2 pin, the mentor's V2 `--trust-tools` names would match nothing and run writable. The probe now distinguishes "pinnable" (now preferring `chat --v2`) from "V3 present but unpinnable" — and mentor turns are refused with an explanation in the latter case instead of degrading silently. Model discovery prefers `chat --list-models --format json` with the plain table as fallback.
- **Pi ambiguity and recovery turns.** Turns pin `--provider <provider>` alongside `--model provider/model`, because pi 1.3.0 reports a bare-model ambiguity instead of guessing when no candidate has credentials — a question a headless turn cannot answer. A turn that recovers via Pi's own auto-retry/compaction now hands off the last run's answer (not the truncated first run joined to it), and a recovered run's error no longer stays stuck as the turn error.
- **Codex approvals and stale models.** Executor turns pin `-c approval_policy="never"`, so a user's `approval_policy = "on-request"` can no longer leave a headless turn waiting on a prompt with stdin closed. Model discovery cross-checks config/history ids against the live `codex debug models` catalog, so a retired id pinned in `config.toml` (which fails every turn with `turn.failed`) no longer surfaces in the picker.
- **Small correctness fixes.** Claude's auto→manual downgrade guard accepts the renamed `manual` spelling (2.1.302) in addition to `default`. Antigravity effort vocabulary is unified on agy's real values (`low|medium|high|xhigh|max` — `minimal` was rejected by the CLI). Kimi's `turn.step.retrying` events surface their error (name, message, HTTP status) and clear it once a retry produces output. Aider's `Detected dumb terminal` startup line no longer turns the whole banner into the reply when `$TERM` is dumb.

## [2.12.0] - 2026-10-18

Transcript search. The pair console gets a find bar: Cmd/Ctrl+F opens a search field in the console header, typing filters the transcript to matching messages with a live match count, Enter/Shift+Enter cycles between matches with scrolling and an active-match outline, and every hit is highlighted with `<mark>` inside the rendered markdown — prose and code alike. Live runs and archived runs search identically.

### Added

- **Console find bar (Cmd/Ctrl+F).** A search field in the console header (next to the role filter) with match count, prev/next buttons and an Esc-to-close; the shortcut is registered in the app shortcut map and suppressed whenever a modal dialog is open over the console. The query composes with the role filter and empty queries restore the unfiltered transcript exactly.
- **Rendered-text matching.** Matches are counted and highlighted against the markdown the console actually renders, not the raw source — a hit that only exists in a link URL, footnote definition or unrendered table cell neither lists the message nor inflates the count. Matching is case-insensitive (unicode-safe), collapses whitespace in prose and matches it literally inside code blocks, and generated footnote chrome stays unmarked.
- **Match cycling.** Enter/Shift+Enter jump to the next/previous matching message, scrolling it into view with a temporary outline. The active match is anchored by message id, so live appends don't shift it; collapsed long bodies expand for the active match and its details toggle stays honest. Cycling keeps working while new messages stream in: presses made during a deferred update replay once the list catches up, and auto-follow resumes only after the search closes. IME composition never triggers a cycle.
- **Search stays responsive on long transcripts.** List work runs off the keystroke via a deferred query, the markdown parse cache is kept warm across keystrokes, and the transcript dedup pipeline runs before the search filter — so which drafts collapse never depends on the query and drop markers survive searching.
- **Localization.** The find bar — placeholder, match counts, prev/next/close labels — is translated across en, zh, ja and ko.

## [2.11.3] - 2026-10-15

Provider maintenance patch: all ten agent CLIs re-audited against their latest releases (opencode 2.0.29, codex 0.162, claude 2.1.300, agy 1.3.5, kimi 2.2.0, pi 1.2.0, grok 1.0.52, kiro-cli 2.31, aider 0.86.2, Muse 1.4.8), with live turn verification for claude, codex and muse. No contract drift beyond the fixes below.

### Fixed

- **Grok zero-token totals.** A successful grok turn whose usage ledger went missing still emitted a final all-zero `usage`, wiping the tokens already accumulated from the assistant events. An all-zero terminal usage is now read as "unknown" (per grok's own headless guide) and the live total is kept.
- **Muse wonder models.** The picker now seeds `muse-wonder-1.0` — Meta's current default coding model — and `muse-wonder-full-1.0`, and both offer the `max` reasoning-effort tier Meta's catalog declares; the old spark-version gate wrongly withheld it from the wonder line.
- **Kiro on macOS.** Kiro installs are found (and spawned) through the app bundle at `/Applications/Kiro CLI.app/Contents/MacOS`, because the official installer never symlinks `kiro-cli` into PATH — previously an installed Kiro read as "not installed".
- **Kiro engine drift.** Kiro turns pin `--agent-engine v2` whenever the CLI supports the flag: a user's V3 startup offer persists `chat.agentEngine = v3`, and V3 matches `--trust-tools` against internal tool ids the mentor's V2 names (`read,grep,glob`) never match — silently dropping the read-only pre-approval.
- **OpenCode error detail.** Provider failures now append the raw upstream error from `error.response.body` (opencode 2.0.14+) instead of dropping it; a body that merely repeats the envelope message is not duplicated.

## [2.11.2] - 2026-10-14

### Changed

- **New app icon.** The orange two-robot mark is replaced with a monochrome double-check (✓✓) on a near-black rounded tile (plus a light counterpart) — one check per agent, for the cross-checked work the pair hands back. Source SVGs and regeneration steps live in `docs/assets/app-icon.md`; README headers now follow the system light/dark appearance.

## [2.11.1] - 2026-10-14

Reliability and polish patch on top of the 2.11.0 shell: runaway turns now die instead of burning tokens forever, budget handoffs stop ping-ponging, session restore is race-free, and several provider CLI mismatches are corrected.

### Fixed

- **Runaway turn guard.** A turn that produces no output for 30 minutes is killed and reported as an error — providers that never emit step events (Claude, Codex, agy, aider) previously had no wedged-process protection at all.
- **Truncated turns are never "completed".** A process that closes stdout but never exits is killed after the grace period and its reply is reported as truncated instead of being accepted as a finished turn.
- **Iteration budget ping-pong.** When the executor hits the iteration budget and the mentor's review says "continue", the pair now pauses for a human (assign a new task or raise the budget) instead of handing back to an executor that immediately re-hits the budget.
- **Plan-gate rejection kept the budget.** Rejecting a gated plan mid-run re-plans without resetting the iteration counter or wiping the acceptance history keyed by it.
- **Session restore races.** Restoring a snapshot now supersedes any turn still live in the process (generation bump + process kill) and seeds the token-usage baseline, so a resumed Session-scope provider reports only its own share after an app restart.
- **Kimi model aliases.** A user alias literally named `kimi/k3` (stored legacy-bare) is no longer wrongly stripped to `k3`, which made the CLI throw `model.not_found`; the qualified `kimi/kimi/k3` form still strips exactly one routing layer.
- **Muse provider pinning.** Turns always pass `--provider meta`, so a user's `settings.json` provider override can no longer reroute the turn and kill JSON output (verified on Muse Code 1.4.7).
- **Dropped handoffs on fast first turns.** A turn that hands off before the freshly created pair lands in the store triggers one pair reload instead of stranding the pair in a running state forever.
- **Command shortcuts inside text fields.** Cmd+K, Cmd+1–3 and friends now fire while a text field has focus; bare-key shortcuts still stay suppressed so typing never triggers commands.
- **Accidental transcript wipes.** Clearing the console from its own button now asks for the same confirmation as the toolbar and palette paths.

### Changed

- **Insights cold start.** The cross-run leaderboard section shows a hint explaining what unlocks it instead of rendering nothing until 5 runs are recorded.
- **Model picker direction.** The dropdown flips upward automatically when its trigger sits in the lower half of the window (previously hidden inside overflow-clipped modals), while an explicit `dropUp` still wins.
- **Accessibility.** Pair-card quick actions are real buttons visible on keyboard focus, and icon-only chrome buttons carry aria labels.
- **Localization.** The back button, directory picker, task placeholder and character hint are now translated across all four locales.

## [2.11.0] - 2026-10-12

A new app shell. The window is organised around three sections — Pairs, Activity and Insights — in a collapsible source-list rail, with the pair console as the detail view you enter by picking a pair. The pairs home becomes a real hub: stat cards, workspace-grouped pair cards, and a banner for pairs restored from a snapshot that need a human decision. A Cmd+K command palette reaches every action and jumps to any pair. Typography splits deliberately: the shell chrome reads in sans, the agent conversation stays a monospaced terminal stream.

### Added

- **Section shell with a source-list rail.** Pairs / Activity / Insights, with a running-pairs badge on Pairs and an attention badge on Activity; Cmd+B collapses the rail to icons and the native menu re-dispatches to the same actions.
- **Pairs hub.** Stat cards (all / running / paused / finished), pair cards grouped by workspace and status with pause/resume/delete quick actions, and the full workspace path on wide windows.
- **Recovery banner.** Pairs restored from a snapshot in Paused, Awaiting Human Review or Error are surfaced on the hub with a one-click jump and a dismiss.
- **Activity and Insights sections.** Needs-attention plus recent activity across all pairs, and the cross-run model-combo leaderboard (still hidden until 5 recorded runs).
- **Command palette (Cmd+K).** Grouped actions — navigation, pair lifecycle, session, view, window — plus fuzzy pair jump, also openable from the window chrome.
- **Collapsible inspector sections and inline diffs.** The operations inspector groups models / run state / resources / files / history / timeline into sections, and file diffs render inline instead of in a modal.
- **Keyboard navigation.** Cmd+1/2/3 jump between sections, Cmd+[ returns to the hub.

### Changed

- **Shell typography.** The shell (rail, hub, inspector, modals, palette) renders in sans at comfortable sizes; the pair stream, diffs and code stay mono. The split is pinned by `tests/shellTypography.test.ts`.
- **Homepage layout.** The shell now fills the window width instead of content-sizing to a narrow column, stat labels center against their numbers instead of hanging below the baseline, and a status group with a single pair spans the full row rather than leaving an empty second column.

### Removed

- The floating quick-actions button, the old pair list section, the first-run empty-state guide, the file-diff modal and the dashboard insight panel — their jobs now belong to the hub, the palette and the inline diff.

## [2.10.2] - 2026-10-10

Provider CLI audit against opencode 2.0.14, codex-cli 0.149.1 (changelog to 0.162.1), claude-code 2.1.295/2.1.296, agy 1.3.0–1.3.3, kimi-code 2.1.1, pi 0.87.0 (changelog to 1.1.0), kiro-cli 2.29.0, aider-chat 0.86.2, grok-build 1.0.44–1.0.46 and Muse Code 1.4.4. Eight integrations matched their CLIs exactly; two fixes below, both covered by regression tests.

### Fixed

- **Pi: the read-only mentor could run MCP tools.** Since pi 1.0.4, `--tools` keeps MCP tools enabled unless an entry starts with `mcp__`, so the mentor's `read,grep,find,ls` allowlist no longer blocked MCP servers' tools. Mentor turns now also pass `--no-mcp` on CLIs that support it (probed from `pi --help`, so older installs are unaffected).
- **Pi: a retried run's tokens were counted twice.** An `agent_end` flagged `willRetry` is superseded by the retry's own `agent_end`, but its usage was recorded as Final first. Superseded runs are now skipped, matching how their text and errors were already handled.
- **OpenCode: a hyphenated step event didn't clear a transient error.** `clears_turn_error` matched `step_finish` but not the `step-finish` spelling the parser accepts elsewhere, so a retried 2.x transport error could stick through recovery output.

## [2.10.1] - 2026-10-07

Provider CLI audit against the latest releases — Claude Code 2.1.291, Codex 0.160.1, OpenCode 2.0.24, Antigravity 1.3.0, Pi 1.0.4, Kimi 2.1.1, Grok Build 1.0.46, Muse Code 1.4.3, Kiro 2.28.0 and Aider 0.86.2 — driven by live runs wherever the CLI could be installed. Every fix below was reproduced first and is covered by a regression test built from captured CLI output.

### Fixed

- **Claude: a handoff message starting with `-` killed the turn.** The message is a bare positional, so a markdown bullet or a `---` diff header was read as an unknown option and the CLI exited 1 before any output. It is now passed after `--`.
- **Claude: the effort picker offered levels some models ignore.** Haiku 4.5 ignores `--effort` entirely and the 4.6 models have no `xhigh`. Levels now come per model from the CLI's own cached model catalog, with the full ladder as the fallback for uncatalogued models.
- **Claude: a bad-model error was shown twice.** The CLI emits the error as a synthetic assistant message before the errored result; that message is no longer kept as reply text.
- **Codex: token usage of resumed turns grew with every turn.** From Codex 0.154.0, `turn.completed.usage` on `exec resume` is the thread's running total rather than the turn's own (bisected live: 0.153.4 per-turn, 0.154.0 cumulative), so per-turn counts, timelines and reports overcounted roughly quadratically. The turn's share is now derived from the session's previous total on those versions. The first resumed turn after an app restart still reports the session total once.
- **Antigravity: the same session-total overcount.** `result.usage` counts the whole conversation on a resumed turn; the turn's usage is now the sum of its per-step usage.
- **Antigravity: a stale effort setting could fail the turn.** agy rejects `--effort` when it contradicts the tier already in the model id (`gemini-3.8-flash-low` with `--effort high`), so `--effort` is no longer passed for tier-suffixed ids.
- **Pi: models with an expired login still looked runnable.** The 2.9.2 readiness check never took effect: `pi auth check` reports "not ready" through a non-zero exit, and its JSON answer was discarded with it. The verdict is now read regardless of the exit code. Pi errors also no longer include the whole JavaScript stack trace, and Pi's managed install location (`~/.pi/agent/bin`) is found without a login-shell PATH.
- **Grok: a failed turn wiped the pair's session.** A turn that fails before its session starts reports an empty session id, which replaced the stored one and made the next turn run `--resume ""`. Blank session ids are now ignored for every provider. Grok detection also honours `GROK_HOME`.
- **Aider: a failed model call was handed off as a normal reply.** Aider exits 0 when the model call fails and prints the error to stdout; a trailing litellm error is now the turn's error, and aider's startup banner is no longer part of the reply.
- **Aider: the read-only mentor wrote into the worktree.** Aider appended `.aider*` to `.gitignore` and wrote history files into the repo, which then showed up in the pair's diff and commits. It now runs with `--no-gitignore` and no history files, and its repo-map cache is treated as a regenerable directory.
- **OpenCode: tool activity always read "Calling tool".** The tool name is now read from where OpenCode puts it.

## [2.10.0] - 2026-10-04

Commit and push a pair's work without leaving the app. The Modified Files panel gains Commit and Push buttons, so a finished run no longer forces a terminal round-trip to land its work.

### Added

- **Commit a pair workspace from the Modified Files panel.** A new Commit button stages everything the tracker already shows — tracked edits plus new files — and commits with a message you type inline. Untracked regenerable directories (`node_modules/`, build output, and friends) are excluded from staging with the same rules the file list uses, so what the panel shows is exactly what gets committed. The result (short SHA and file count) is confirmed in the panel. An empty message or a clean tree is rejected with a clear error instead of a confusing git failure.
- **Push the pair's branch to its remote, on any branch.** A new Push button (labelled with the branch name) runs `git push -u` for the current branch — worktree branches included, so pairs working on isolated `the-pair/…` branches can publish their work the same way. An already-up-to-date push is reported as success rather than an error; detached-HEAD and missing-remote failures surface git's own message verbatim.
- **Commit and Push buttons on the pair detail page** alongside the existing modified-files list, localized in all four languages (en/ja/ko/zh).

## [2.9.2] - 2026-10-02

Follow-up provider CLI audit, again driven by live runs against the installed binaries. The previous audit (2.9.1) verified the flags each adapter sends; this one caught the places where the CLIs had quietly changed behaviour underneath them. Eight broken behaviours fixed, each reproduced before the fix and covered by a regression test.

### Fixed

- **Codex: any handoff message starting with `-` killed the turn before it started.** The prompt is a bare positional, so a leading `- ` (a markdown bullet or a `---` diff header — routine in handoff text) was read as a flag and aborted with `error: unexpected argument`. The message is now passed after a `--` separator.
- **Codex: a pair in a plain (non-git) directory could never start a turn.** Codex refuses to run outside a git work tree without `--skip-git-repo-check`, exiting 1 before any JSON event. Pairs default to the user's own directory, which the app never validates as a repo. The flag is now always passed (it is global, so `exec resume` accepts it too).
- **OpenCode: every turn's reply included mid-turn narration.** `run --format json` no longer emits the closing `step_finish` event, so the code that picks the final step's text never matched anything and every OpenCode reply fell through to a fallback that joins _all_ text fragments — the other agent received "I'll run that command." style narration glued onto the answer.
- **OpenCode: a repo that disables the `plan` agent broke every mentor turn.** OpenCode reads `opencode.json` / `.opencode/` from its working directory, but the app only checked the global config, so `--agent plan` was still passed and 2.x answers that with `Agent not found: "plan"`. The pair's directory is now part of the check.
- **Claude: the model picker could go empty.** Model discovery scraped `claude --help` for `claude-…` ids, but 2.1.287's help lists bare aliases only — the string `claude-` appears nowhere in it, so a fresh install showed no Claude models at all. The CLI's own cached catalog (`~/.claude/cache/model-catalog/*.json`) is now read instead.
- **Antigravity: a turn with every tool action refused looked like a clean success.** agy reports refused actions in `denied_actions` while still returning `status: "SUCCESS"`, an empty response and exit code 0 — the pair saw a finished turn with an empty handoff. Refusals are now surfaced as the turn's error. A genuine error still wins over the refusal notice.
- **Antigravity: prompts starting with `-` were corrupted.** The leading-newline workaround was based on a flag-parsing assumption that no longer holds — `--print` takes the next argument verbatim — so the newline just became part of the message. The workaround is gone.
- **Muse: the effort picker offered a level that fails the turn.** The ladder was one-size-fits-all, but `muse-spark-1.2` rejects `max` outright (API error 400). The ladder is now per-model, and `ultra` is dropped entirely — it silently resolves to the untiered lane on every catalogued model. Muse config lookup also honours `XDG_CONFIG_HOME` / `MUSE_AUTH_PATH` the way the shipped launcher does, so Linux users with a custom config root are no longer told Muse is not signed in.
- **Grok: a failed turn reset the token counter to zero.** A failed turn's `result` event carries an all-zero `usage` sentinel ("read an all-zero usage as 'unknown', not 'free'" — the CLI's own docs), which was treated as the final count and overwrote the real tokens seen during the turn. The auto-approval flag also moved from the hidden `--yolo` alias to its documented spelling `--always-approve`, so nothing breaks if the alias is dropped.
- **Aider: most built-in fallback model ids did not exist.** Five of the seven seeded ids (`claude-sonnet-5`, `claude-opus-5`, `gpt-5.4`, `gpt-5.4-mini`, `gemini-2.5-pro`) appear nowhere in aider 0.86.2's model catalog, so aider ran them on stock defaults with the warning suppressed. The seeds are now ids the shipped catalog actually contains.
- **Pi: an expired credential looked like a healthy install.** `pi --list-models` prints its whole static catalog regardless of credentials, so detection treated a stale or expired login as ready and then every turn failed. Readiness now comes from `pi auth check`, and models whose provider is not ready drop out of the picker.
- **OpenCode: `minimax-coding-plan` / `minimax-cn-coding-plan` models can use reasoning variants.** Both providers serve `MiniMax-M3#thinking` / `#none`; they were excluded from the variant offer, so the effort control was hidden for those subscriptions.
- **`npm run coverage:rust` was broken.** It used a `rustc` flag the installed toolchain rejects and pinned llvm tool paths that Homebrew's rust does not ship. Both fixed; the llvm tools are now found wherever they actually live.

## [2.9.1] - 2026-09-30

Provider CLI audit: all ten supported CLIs were re-verified — by live runs against the installed binaries wherever they could be installed, and against vendor docs otherwise. This release fixes the one real mismatch it turned up.

### Fixed

- **Codex reasoning-effort levels now come from the CLI, not a hardcoded guess.** The effort ladder was derived from model-name prefixes (`gpt-5…` → four levels, `gpt-6…` → five), but Codex's ladder is per-model and changes with its catalog. On Codex CLI 0.149.1 this was wrong in both directions: `gpt-5.6-terra` was missing `max` and `ultra`, `gpt-5.6-luna` was missing `max`, and `gpt-reserve` matched no prefix rule so its effort control was hidden entirely. Offering a level a model rejects fails the turn, and omitting one only narrows the picker — so the guesser was also capable of breaking runs. The levels are now read from `codex debug models` (probed once per binary, like the existing OpenCode and Pi capability probes), which stays correct as the catalog moves. A conservative prefix-based ladder remains as the fallback for a CLI too old to answer.

### Changed

- **Provider integrations re-verified against the latest CLIs.** Confirmed unchanged by live run: OpenCode 2.0.14 (`run` flags, `#variant` model suffix, `--agent plan` mentor mode); Codex 0.149.1 (`exec`/`exec resume`, `--json`, `--output-last-message`, nested-JSON `turn.failed` errors — note `codex exec resume` still offers no `--sandbox`); Claude Code 2.1.285 (stream-json envelopes, `init.permissionMode`, `result` usage, `--effort`, permission modes); Antigravity 1.2.11 (envelope schema and the `--print` argument rules, including the leading-dash prompt guard); Kimi 2.1.1 (stream-json still carries no usage data); Pi 0.87.0 (`agent_end` schema, and the mentor's `read,grep,find,ls` allowlist matches its actual built-in tool names); Muse Code 1.4.0 (exec envelope, mentor read-only flags, still no usage). Confirmed against vendor docs: Kiro (`chat --no-interactive`, `--trust-tools`, `--effort`); Aider 0.86.2 installed and run — every flag present, no `--json`; Grok Build 1.0.44 — `streaming-messages-json` confirmed as a real, distinct output format. The frontend provider maps (`ProviderKind`, login commands, install URLs, `PROVIDER_PRIORITY`, `inferProviderFromModel`, `stripProviderPrefix`) were cross-checked against the Rust trait and carry no drift.
- **Provider priority ranking is exhaustively typed.** `PROVIDER_PRIORITY` is now a `Record<ProviderKind, number>`, so adding a provider to the union fails to compile until it is ranked. An unrecognised provider now sorts after every known one instead of tying with the last-ranked (Muse) and falling back to alphabetical order.

## [2.9.0] - 2026-09-28

Every pair can now do its work in an isolated git worktree on a fresh auto-named branch — off the current branch by default, and rotated per task on request.

### Added

- **Worktree isolation for pairs.** Creating a pair in a git repository now defaults to isolating the agents in `.worktrees/pair-<id>` on a new `the-pair/pair-<id>` branch, so agents never touch your working tree. Your uncommitted changes stay put, and multiple pairs can isolate off the same branch concurrently. A base branch can still be selected for the fresh branch to start from. Non-git folders (and repos with no commits yet) keep the previous in-place behavior. The create modal shows the opt-in with a preview of what will be isolated; the branch picker becomes a base-branch picker when isolation is on.
- **Fresh worktree per task.** Assigning a new task to an existing pair can rotate it onto a fresh worktree and branch. The previous run's work is preserved exactly as on delete (uncommitted changes stashed, its `the-pair/…` branch kept when it holds commits no other branch has), and if that preservation fails the assignment is refused with the pair untouched.
- **The pair's branch is visible.** The title bar shows the `the-pair/…` branch the pair works on, and the assign-task modal shows the working branch plus the base it started from.
- **Headless e2e suite.** `npm run e2e:web` runs the real UI in headless Chromium against a scripted Tauri IPC mock (no GUI, no Appium), asserting the exact payloads the UI sends. Covered: worktree default-on, opt-out, and per-task rotation. The desktop (Appium mac2) suite remains available on demand via `npm run e2e`.
- **Component unit tests.** `npm run test:ui` renders the modals and chrome under jsdom with React Testing Library on top of the `@tauri-apps/api` IPC mock. Coverage commands: `npm run coverage:ts` and `npm run coverage:rust`.

### Changed

- **Command bodies are thin.** `pair_assign_task`'s validation, workspace rotation, and process-context rebuild were extracted into testable functions (`validate_assign_task`, `prepare_new_run_workspace`, `prepare_run_context`). `pair_assign_task` now returns the pair (possibly rotated), which the renderer uses to sync the workspace it displays.
- **Coverage policy.** New or changed code carries 95%+ line coverage, measured on changed lines (`npm run coverage:ts`, `npm run coverage:rust`). The policy and the test harness layers are documented in `AGENTS.md`.

## [2.8.3] - 2026-09-26

Provider CLI audit: every supported CLI (OpenCode, Codex, Claude, Antigravity, Kimi, Pi, Kiro, Aider, Grok, Muse) was re-verified against its latest release — by live CLI runs where installable — and the integrations were confirmed or brought up to date.

### Fixed

- **gpt-6 Codex models get reasoning-effort options.** Codex CLI 0.157.x added `gpt-6-luna` and `gpt-reserve`; they appeared in the model picker but offered no effort levels. gpt-6 models now offer low/medium/high/xhigh/max.

### Changed

- **Provider integrations re-verified against the latest CLIs.** Confirmed unchanged: OpenCode 1.18.x/2.x flags, event schema and plan-agent mentor mode; Codex 0.157.1 `exec`/`resume` semantics and usage events; Claude Code 2.1.283 stream-json and permission modes; Antigravity 1.2.11 envelopes and resume; Kimi 2.1.1 stream-json and session resume; Pi 0.87.x `message_end`/`agent_end` schema; Kiro 2.24.0 trust flags and effort levels; Aider 0.86.2 flags; Grok Build streaming-messages-json and model catalog; Muse Code 1.4.0 exec envelope and resume. Known upstream quirk documented: OpenCode 2.x omits the final `step_finish` event, so its turn token totals can miss the last step (OpenCode 1.x, still shipped by brew/npm, is unaffected).

## [2.8.2] - 2026-09-26

A codebase-wide bug sweep: every module was reviewed, and the fixes below were re-reviewed for regressions before release.

### Fixed

#### Your work and your repo

- **Deleting a pair no longer destroys the executor's work.** Worktrees were created on a detached HEAD and force-removed on delete, so anything not copied out by hand was lost. Each pair now works on its own `the-pair/pair-<id>` branch. On delete, uncommitted changes are saved to `git stash` in the main repo and commits stay on that branch (or a `the-pair/rescued-<sha>` branch). Regenerable dependency folders (`node_modules`, `.venv`, `target`, …) are not stashed. If the work can't be saved (e.g. a nested repo or a very large untracked set), nothing is deleted and the error is shown. A half-finished removal can be retried, and deleting a pair no longer unregisters your other worktrees.
- **Mentors are read-only for more providers.** A Kiro mentor ran with `--trust-all-tools`, and an Aider mentor ran in edit mode with `--yes-always`, so both could edit the repo. Kiro mentors now trust only read-only tools. Aider mentors use ask mode without shell-command suggestions. OpenCode mentors use the `plan` agent (on OpenCode 1.1+; skipped when your global OpenCode config disables it). Kimi can't be restricted from its CLI; its mentor is read-only by prompt only.
- **`git status` polling no longer breaks the executor's own git commands.** The 5-second poll took `.git/index.lock`, so concurrent `git add`/`git commit` calls failed intermittently. Status parsing now handles spaces, CJK names, renames and new folders, and an unignored `node_modules` no longer floods the changed-files list. Diffs work for deleted files and in repos with no commits yet.
- **Branch names are validated.** A remote branch whose name started with `-` was passed to `git` as an option; selecting `origin/-M` could rename your current branch. The phantom `origin` entry is gone from the branch picker, and `|` in commit subjects no longer garbles the list.
- **Session reports no longer land in your repo.** They are written to the app's data folder, one file per run, instead of `<repo>/.pair/reports`.

#### Running pairs

- **Pause, Stop and Delete actually stop a pair.** The end of a turn could undo a pause (status flipped back to Reviewing and the mentor review started anyway). The whole CLI process tree is now killed, not just the launcher (the npm `codex` wrapper used to leave the real binary running). A stopped turn can no longer change a newer run's state.
- **Fixed an app-wide hang** when one pair finished its review while another pair was being created or resumed (the two backend locks were taken in opposite orders).
- **Acceptance checks can't hang a pair.** `npm run test` in watch-mode projects (Create React App, Karma) ran forever. Checks now run with `CI=true`, time out, and are cancelled on pause. A check that times out is reported as skipped, not failed.
- **Plans and verdicts reach the other agent intact.** Claude's intermediate narration no longer leaks into the handoff, the final answer is no longer dropped in favour of the longest fragment, and a verdict written before a trailing tool call is kept. Aider and Kiro replies keep their `{` / `}` lines, so their JSON verdicts parse.
- **A finish needs the verdict to agree.** `TASK_COMPLETE` only finishes a run when the verdict agrees (or there is none), and low-confidence finish verdicts are sent back for repair.
- **Resume works as expected.** Resuming a pair paused during its first plan gives the mentor the planning prompt, not the reviewer prompt. Reaching the iteration limit hands the next turn to the mentor for review instead of looping on pause. Double-clicking Resume or Retry no longer starts two turns.
- **Runs interrupted by quitting the app can be resumed.** Snapshots are now saved on every status change and turn end, so an interrupted run comes back Paused with its task. Snapshots from older versions still load as Idle.
- **Snapshots actually save.** Renderer saves were rejected over status capitalization, so task specs, run history and model overrides were lost on restart. Snapshot writes are now atomic, per-pair locked and merged rather than overwritten, and older snapshot files load again.
- **The task description is kept by the backend**, so resume/retry prompts, reports and insights no longer see an empty task.
- **Models run through the right CLI.** Codex `codex-*` models and Grok/Muse custom aliases were re-guessed as OpenCode at every handoff. Changing a model no longer wipes the other role's reasoning effort, and a changed model starts at its default effort.
- **No more false "stalled" warnings** on turns longer than 10 minutes for JSON-streaming providers.
- **A turn that fails to start** shows an error instead of leaving the pair looking busy, and a failed pair creation cleans up after itself.
- **Oversized prompts** fail with a clear message instead of "Failed to spawn process".

#### Providers and detection

- **The app runs the same CLI copy as your terminal.** Launched from Finder, it picked old nvm copies (e.g. opencode 1.x over Homebrew 2.x). PATH is now captured from an interactive login shell (so `.zshrc`/`.bashrc` additions such as `~/.local/bin` and nvm count) and follows your shell's order. The capture is bounded, so a slow or prompting profile can't hang startup.
- **Model lists no longer vanish** when a CLI prints more than 64 KB while listing models.
- **OpenCode** config and auth paths follow `OPENCODE_CONFIG_DIR` / XDG like opencode does. Zen and your own API-key route for the same model stay separate (the Zen route is labelled "OpenCode Zen"). Token counts include cache and reasoning tokens and cover the whole turn (Pi too).
- **Windows:** npm-installed CLIs (`.cmd` shims) are found and launched, console windows no longer flash on every probe or turn, and acceptance checks find `npm.cmd`.

#### App

- **The app no longer freezes** during model detection, pair deletion, branch listing, file diffs, snapshot saves or recent-activity refreshes. These now run off the UI thread.
- **Links in agent output open in your browser.** On macOS they did nothing.
- **Insights, recommendations and the real branch list load.** A broken Tauri-runtime check made the app think it wasn't running in Tauri.
- **Input:** Enter used to confirm a Chinese/Japanese/Korean IME candidate no longer submits the task, and composing text is no longer shown twice. Enter in a picker's search box no longer submits the whole dialog, and Escape closes only the dropdown.
- **Per-pair state stays per pair.** Drafts, attached files and unsaved model edits no longer carry over when you switch pairs, and viewing an archived run no longer locks every other pair's console.
- **Dialogs:** "Restore task" restores the task text and is disabled while the pair is busy. Presets no longer wrap the task twice. The branch resets when you change the directory, and typing a path no longer scans the disk on every keystroke.
- **Errors are visible:** failed submits, Stop/Retry failures, background handoff failures and failed model loads are shown where they happen instead of disappearing.
- **The operations panel (with Retry)** is visible at every allowed window width.
- The console no longer jumps to the bottom while you're reading, the message filter no longer hides the live turn, "Clear Session" sticks, a new run no longer shows the previous run's finish time, and the update dialog shows install progress and errors.
- **Exported HTML reports** block entity-encoded `javascript:` links; raster images are kept. `$` in a task is no longer mangled by preset templates, and `@file.` mentions before a period are recognized.
- Missing translations (`common.thinking` and several ja/ko keys) added.

#### Release and build

- Releases are serialized, tag the built commit, and never overwrite an existing release's assets (v2.6.0 was published twice).
- Signing material is written to the runner's temp dir and removed afterwards, third-party actions are pinned to commit SHAs, and write permission is limited to the publish job.
- `npm run bump` also updates `package-lock.json`, `Cargo.toml` and `Cargo.lock`. The changelog gate and release-notes extraction share one parser, and the release notes' Contributors list works again.
- Removed a leftover Electron CSP `<meta>` tag and unneeded hardened-runtime exceptions (JIT, unsigned executable memory, library-validation bypass).
- `npm run dev:mock`, `dev:smoke` and `e2e` work on Windows.

### Notes

- CLIs installed only under a non-default nvm Node version are no longer picked up; set that version as your nvm default or install the CLI globally.
- Acceptance checks run with `CI=true` (e.g. snapshot tests won't write new snapshots).
- An OpenCode `plan` agent disabled only in a project-level `opencode.json` isn't detected yet; disable it globally, or re-enable it, if an OpenCode mentor fails with `Agent not found: "plan"`.

## [2.8.1] - 2026-09-23

Provider CLI audit against the installed/latest CLIs (Claude Code 2.1.280, Codex 0.149.1, opencode 2.0.3, Antigravity 1.2.7, Kimi Code 2.0.2, pi 0.79.2, Kiro 2.23.0, aider-chat 0.86.2, Grok Build 1.0.40, Muse Code 1.3.0).

### Fixed

- **Codex: every resumed turn failed.** `codex exec resume` rejects `--sandbox`, so every turn after a pair's first aborted at argument parsing. The sandbox is now set with `-c sandbox_mode="…"`, which both `exec` and `exec resume` honor (a resume with no sandbox setting would have fallen back to the user's `config.toml`). `turn.failed` events now surface their error message instead of "No textual output captured", and the reasoning-effort picker appears for gpt-5.x models (`low`–`xhigh`), not only o-series ids.
- **Codex model list:** `[tui] status_line` entries (e.g. `codex-version`) and models the live catalog marks `"visibility": "hide"` no longer appear as models.
- **Pi: every turn failed.** `pi --list-models` prints a table, and each whole row (header included) was stored as a model id. Rows are now parsed into `provider/model` ids. Pi turns also now resume their session (`--session-id`), report token usage from `message_end`/`agent_end`, surface failures pi records only as `stopReason: "error"` (it exits 0), return just the final assistant message instead of duplicating it on tool-using turns, guard prompts starting with `@` (read as `@file` attachments), and run the Mentor with pi's documented read-only tool allowlist (`--tools read,grep,find,ls`).
- **Antigravity (`agy`) now uses structured output.** Turns run with `--output-format stream-json`: the reply comes from the `result` event, token usage (including cache reads) is reported, `status: "ERROR"` results surface their error, and conversations resume across turns via `--conversation <id>` (captured from the `init` event). The hard `--print-timeout 10m` is gone — an expired timeout returned partial output as a success; agy 1.2.6+ waits for the turn to finish by default. Effort variants such as `gemini-3.8-flash-low/medium/high` now merge into one picker entry.
- **Grok Build replies were garbled.** `streaming-json` `text` lines are ~10 ms stream fragments, which were trimmed and re-joined with newlines. Turns now use `--output-format streaming-messages-json` and read the final text, usage, and errors from the terminal `result` line. `grok-4.5` is listed alongside `grok-4.6`, and `grok-4.6` offers `xhigh` effort.
- **OpenCode 2.x:**
  - A handoff message starting with `-` made `opencode run` print its help (exit 0), which was then stored as the agent's reply. Such prompts are now guarded with a leading newline.
  - Models from the renamed `providers` config key are read again, and on 2.x every route `opencode models` lists is treated as connected (credentials moved from `auth.json` into `opencode.db`). Model listing retries briefly while opencode's background server is still starting.
  - `error` events now surface their message; a later `text`/`step_finish` clears a transient error the CLI recovered from.
- **Claude Code:**
  - Model discovery scanned the entire `--help` text once the `--model` description ended, adding ~28 fake models (permission modes, output formats). Only the `--model` block is read now, and bare aliases are skipped because they were routed to the wrong CLI.
  - Input token counts now include cache reads and cache writes (previously e.g. 2 instead of 54,226).
  - When auto mode is unavailable for the selected model (e.g. Haiku), Claude Code silently starts in manual mode and denies every edit while reporting success; this is now surfaced as a turn error.
  - API errors show their actual reason instead of a generic message, without repeating it as the reply.
  - The Sign In command is now `claude auth login` (`claude login` started a chat with "login" as the prompt).
- **Kiro:** the selected model is now passed with `--model` (it was dropped, so turns ran on the account default). `chat --list-models` rows are parsed to their model id, and models are only listed once signed in (the command starts Kiro's browser login when signed out).
- **Aider:** `--yes-always` also approved aider's own prompts, so runs could open browser tabs, self-upgrade via pip, or opt into analytics. Turns now pass `--no-show-model-warnings --no-check-update --no-show-release-notes --no-analytics`. The unrunnable fallback `deepseek-coder-v3` is replaced with `deepseek/deepseek-chat`, configured model ids containing `:` (Bedrock, Ollama) are no longer truncated, and keys in `~/.aider/oauth-keys.env` or `~/.env` count as signed in.
- **Muse Code:** removed the `none` reasoning effort, which the Meta provider rejects before any model call (saved pairs using it fall back to the default). Turns pass `--trust-workspace` (this run only) so `AGENTS.md` and project rules are loaded.
- **Kimi Code:** model discovery honors `KIMI_CODE_HOME`.
- **Plain-text providers (aider, Kiro):** reply lines that happen to be valid JSON are no longer parsed as events and swapped in for the whole answer.
- **All providers:** child processes get a null stdin, so CLIs that read piped stdin before starting (pi, `claude -p`, `codex exec`) no longer wait on the app's own stdin.

### Docs

- README (en/zh/ja/ko), `llms.txt`, and the SEO schemas list all ten supported provider CLIs with current install links.

## [2.8.0] - 2026-09-19

### Added

- **Grok Build CLI provider.** xAI's `grok` CLI is now a supported provider. Turns run headlessly via `grok -p <prompt> --output-format streaming-json -m <model>`; executors run with `--yolo`, mentors with a CLI-enforced read-only tool allowlist (`--tools read_file,grep,list_dir`). Sessions resume via `--resume` (the camelCase `sessionId` from the terminal `end` event is now captured), reasoning effort forwards through `--reasoning-effort`, and token usage is read from `usage`/`end` events (cache buckets folded into the input count). Detection covers the `grok` binary, `~/.grok/auth.json` or `XAI_API_KEY` auth, the built-in `grok-4.6` model, and custom `[model.<alias>]` entries from `~/.grok/config.toml`. Setup guidance: `grok login` / `https://github.com/xai-org/grok-build`. Verified against the xai-org/grok-build headless documentation (2026-09-19).
- **Muse Code CLI support (`muse`).** Meta's terminal coding agent joins The Pair as a tenth provider, driven by `muse exec --json`. Verified against Muse Code 1.0.3 (2026-09-19) — note the published docs still name `muse-spark-1.2` as the default while the shipped binary uses `muse-spark-1.3`.
  - **Mentor turns are read-only at the CLI, not just by prompt.** Muse is the only supported provider that can enforce the Mentor's role: mentor turns add `--disable-write --disable-shell`, so a Mentor that ignores its role prompt still cannot edit files or run commands.
  - **Sessions.** `--session-id` is create-or-resume (re-running with a prior id continues that session's stream), so the standard new-first flow applies: the id is captured from the session-kind `stream.id` on turn 1 and passed back thereafter.
  - **Event parsing.** The turn result is read only from `run.terminal.*` payloads. The generic text walker is bypassed because `turn.input.user` carries the agent's own prompt (which would echo back as its reply) and `run.output.delta` repeats text the terminal payload already holds in full. A `task.lifecycle.failed` subtask is deliberately _not_ treated as a turn error — Muse routinely completes a run while an internal reminder subtask reports failure.
  - **Models.** Muse ships no `models list` subcommand and accepts unknown `--model` ids silently, so the catalog seeds `muse-spark-1.3` / `muse-spark-1.2` and unions in whatever model the user has configured in `~/.config/muse/settings.json`. Reasoning effort exposes the CLI's full `none…ultra` ladder. No token usage is emitted by `muse exec --json`, so counts stay hidden (as with Kimi).

## [2.7.3] - 2026-09-19

### Fixed

- **OpenCode 2.x reasoning variants.** `--variant` was removed in opencode 2.0.3; variants are now baked into the model id (`provider/model#variant`). The previous probe (`opencode_supports_variant_flag`) only looked for the old `--variant` flag, so on 2.x the `--variant` arg was silently dropped and the `adaptive`/`disabled` reasoning picker for `MiniMax-M3` had no effect. Replaced with `OpencodeVariantSyntax` that probes `opencode run --help` and selects one of three encodings: `Flag` (1.x, separate `--variant`), `Suffix` (2.x, `model#variant`), or `Unsupported` (no variant control).
- **Antigravity (`agy`) reasoning effort passthrough.** agy 1.2.0 (2026-09-19) added a `--effort low|medium|high` flag. The provider now forwards the picked reasoning effort via `--effort` instead of silently dropping it; the legacy `--thinking-budget` flag is still rejected by agy and is never emitted.
- **Pi `max` thinking level no longer breaks old pi installs.** `max` was re-added to pi in 0.80.6, but on pi 0.79.2 (the installed baseline) `pi --thinking max` hard-fails with `Invalid thinking level "max"`. The picker now exposes `max` only when `pi --help` advertises it (probed once per process via `pi_supports_max_thinking_level`). Older installs get the deterministic `off, minimal, low, medium, high, xhigh` set; newer installs gain `max` automatically.

### Verified (no changes required)

- **Claude Code 2.1.276** — `--effort low|medium|high|xhigh|max`, `--output-format stream-json`, `--permission-mode`, `--resume`, and the `result`/`assistant` event schema all match the Pair's integration. Verified 2026-09-19.
- **Kimi Code 2.0.1** — `-p <prompt>` / `--output-format stream-json` / `--model <alias>` / `--session <id>` all work; the 2.x major bump did not change the wire protocol used by The Pair (event schema unchanged from 0.42.0). Argument order around `-p` is strict and the Pair already places flags after the prompt value, so no command change needed.
- **Codex CLI 0.149.1** — `codex exec` / `exec resume`, `--json`, `--output-last-message`, `-c model_reasoning_effort=`, `--model`, `--sandbox`, and the `turn.completed` JSON event schema are unchanged.
- **Kiro CLI 2.21.x** — `chat --no-interactive --trust-all-tools --resume-id <sid>` and the plain-text output surface are unchanged. `--engine v2 --output-format stream-json` remains the path to session-id / token-usage surfaces.
- **Aider (aider-chat 0.86.x)** — `--message`, `--model`, `--yes-always`, `--no-auto-commits`, `--no-dirty-commits`, `--no-pretty`, `--stream`, and `--reasoning-effort` are unchanged. No `--json` flag exists.

### Internal

- Added `extract_pi_thinking_levels` helper for parsing `--thinking` help output.
- `OpencodeVariantSyntax` replaces the bool `opencode_supports_variant_flag` API.
- Module docstrings / "verified against" stamps refreshed to current dates across `claude.rs`, `kimi.rs`, `kiro.rs`, `aider.rs`, `process_spawner.rs`, and `provider_registry.rs`.

## [2.7.2] - 2026-09-11

### Fixed

- **Aider:** dropped the non-existent `--json` flag from the turn command. Aider has no JSON output mode (verified against aider-chat 0.86.x); the provider now switches to `OutputTransport::Stdio` and reads the streamed plain Markdown directly instead of trying to parse NDJSON events. The argparse error `unrecognized arguments: --json` previously aborted every aider turn at spawn time.
- **Claude Code:** reasoning effort is now forwarded via `--effort <level>` (verified against claude-code 2.1.267). Claude Code 2.1.111+ exposes `--effort low|medium|high|xhigh|max`; the picker surfaces those levels and the flag is passed verbatim. The pre-2.1.111 belief that `--reasoning-effort` hard-crashes the turn is replaced with the actual supported flag. The dead `content_block_delta` / `content_block_stop` arms in `extract_token_usage` (Anthropic raw SSE shapes, not Claude Code's stream-json protocol) are removed.
- **Claude Code model discovery:** `collect_model_ids_from_help_line` now stitches wrapped `--help` continuation lines before extracting candidates, so `claude --help` (which wraps the `--model` description across multiple indented lines) no longer returns an empty model list. Verified against claude-code 2.1.267.
- **Pi:** `max` is restored to the reasoning-effort picker (`--thinking`). It was re-added to pi in 0.80.6 and is supported on GPT-5.6 / adaptive Claude models; the picker now exposes it again, and the surrounding comment is updated to reflect pi 0.85.x.
- **Antigravity (`agy`):** corrected the install URL (the old `google-gemini/antigravity` slug returned 404; the real repo is `google-antigravity/antigravity-cli`). Updated in both Rust `install_url()` and the frontend `PROVIDER_INSTALL_URLS` map.
- **Kimi Code:** refreshed the "verified against kimi-code 0.29.1" comments to 0.42.0 across `src-tauri/src/providers/kimi.rs` and `src-tauri/src/process_spawner.rs`. No interface drift found in 0.29.2 → 0.42.0; the new `system.version` meta event is already filtered by `collect_json_candidates`.

### Added

- **Claude Code reasoning-effort picker:** `reasoning_effort_levels` returns `low`/`medium`/`high`/`xhigh`/`max` so the picker surfaces Claude Code 2.1.111+ effort controls.
- **Aider static fallback models:** `discover_aider_models` now includes `claude-sonnet-5` and `claude-opus-5` (in addition to the existing `claude-haiku-4-5` / `gpt-5.4` / `gemini-2.5-pro` / `deepseek-coder-v3`) to match the current aider-chat 0.86.x catalog.
- **Kiro CLI version stamp:** module docstring and `extract_token_usage` now record "verified against kiro-cli 2.21.x (2026-09-01)" so future audits can see what surface was checked. The existing `--resume-id` plumbing is annotated as currently unreachable (plain-text transport never surfaces a session id); switching to `--engine v2 --output-format stream-json` is documented as the way to make resume and token usage work.

### Verified (no changes required)

- **OpenCode 1.18.30** — headless flags (`run`, `--model`, `--session`, `--format json`), reasoning-effort gate (`--variant`), detection (`opencode models`), and login (`opencode auth login`) all match the Pair's integration.
- **Codex CLI 0.154.0** — `exec` / `exec resume`, `--json`, `--output-last-message`, `-c model_reasoning_effort=`, `--model`, `--sandbox`, and the `turn.completed` JSON event schema are unchanged.

## [2.7.1] - 2026-08-20

### Changed

- **Provider CLI interface refresh ("update agents").** Audited all eight provider CLI surfaces against their current releases and fixed the drift:
  - **Codex:** `codex auth` was removed; the auth entry point is now `codex login`. Updated the login command shown in onboarding (Rust `login_command()` + frontend `PROVIDER_LOGIN_COMMANDS`).
  - **Pi:** the `--thinking` flag no longer accepts `max`; the current level set is `off`/`minimal`/`low`/`medium`/`high`/`xhigh`. Updated the reasoning-effort picker options.
  - **Antigravity (`agy`):** `agy models` now prints `slug<TAB>Display Name` pairs (e.g. `gemini-3.7-flash-high	Gemini 3.7 Flash (High)`), and model slugs (not display names) are what `--model` accepts. Model discovery previously filtered on the old display-name format and surfaced nothing; it now parses the slug + display name and stores the slug as the runnable model id. Also fixed the login command — `agy auth` does not exist, so onboarding now points at the interactive `agy` sign-in.
  - **Kiro:** headless turns now pass `--resume-id <SESSION_ID>` for multi-turn pairs (the session id was previously dropped, so every turn restarted with empty context); runtime session strategy switched to resume-existing.
  - **Aider:** reasoning effort is now forwarded via `--reasoning-effort` instead of being dropped.

  Claude, Kimi, and OpenCode interfaces were verified against the current CLIs and required no changes.

## [2.7.0] - 2026-08-11

### Added

- **MiniMax-M3 thinking variants via OpenCode.** Models routed through OpenCode on the `minimax` and `minimax-cn` source providers (e.g. `minimax/MiniMax-M3`, `minimax-cn/MiniMax-M3`) now expose `adaptive` and `disabled` reasoning options in the model picker. The selected option is passed to OpenCode's `--variant` flag (`adaptive`→`thinking`, `disabled`→`none`). The `--variant` flag is gated on CLI support — `opencode run --help` is probed once (cached via `OnceLock`) so older installs without the flag silently skip it instead of hard-failing. Models on other source providers (OpenRouter, Fireworks, etc.) are unaffected and keep their provider defaults.

### Fixed

- **Reset reasoning button in ModelPicker.** When a model exposes non-standard reasoning options (e.g. `adaptive`/`disabled` instead of `low`/`medium`/`high`), a "reset" link now appears to clear the selection and return to the provider default. Previously, selecting a reasoning option on such models had no path back to unset.
- **`defaultLeafForRoute` no longer forces the first effort option** when no `medium` level exists. For models with only `adaptive`/`disabled`, the default selection is now the provider default (no effort) rather than auto-selecting `adaptive`.
- **Racy Rust env tests.** `process_spawner`'s `apply_provider_cli_env` test mutated `HOME`/`APPDATA`/`LOCALAPPDATA` process-wide without holding the env mutex that `provider_registry`'s tests use, so `cargo test`'s thread pool could leak an `APPDATA` value into `binary_exists_at_known_locations_finds_windows_global_npm_bins`, failing it and poisoning the mutex into 11 cascading `PoisonError` failures. Both modules now share one poison-tolerant lock (`src-tauri/src/test_env.rs`), and the Windows npm lookup test clears ambient `APPDATA`/`LOCALAPPDATA` so it also passes on real Windows machines.

## [2.6.0] - 2026-08-11

### Added

- **Aider CLI provider (`aider`).** The Pair now supports [Aider](https://aider.chat) as an eighth provider — the most popular open-source CLI coding agent (~44k GitHub stars). Turns run via `aider --message "<prompt>" --model <model> --yes-always --no-auto-commits --no-dirty-commits --json --stream` for headless NDJSON output. Aider is BYOK (bring your own API key) supporting Anthropic, OpenAI, Google, DeepSeek, OpenRouter, Azure, and local models via Ollama. Auth detection checks for known API key env vars. Models are discovered from `~/.aider.conf.yml` with a static fallback list of common models. Aider is stateless per `--message` invocation (git history is the persistence), so `SessionStrategy::NewFirst` is used.
- **"update agents" command.** AGENTS.md now documents a procedure for auditing all provider CLI interfaces when the user says "update agents" — web search latest docs, optionally install tools in isolated environments to examine CLI surfaces firsthand, and update mismatched `build_turn_command()`, `extract_token_usage()`, `collect_json_candidates()`, and `detect_*` functions.
- **Mock entry for Aider** in `detect_all_mock()` so e2e/mock tests can exercise the new provider.
- **E2E test for Aider provider lifecycle** — creates a pair with the Aider mock model and verifies the full Mentoring → Executing → Reviewing → Finished lifecycle.
- **Unit tests for Aider** — 11 Rust tests (command construction, prefix stripping, leading-dash guarding, JSON event parsing, stateless session handling) and 3 TS test files updated (providerResolution, providerSetup, modelCatalogGrouping).

## [2.5.1] - 2026-08-10

### Added

- **E2E test coverage expanded to 95%+.** 8 new spec files (navigation, form-validation, pause-resume, error-recovery, plan-review, pair-management, console-features, provider-models) and 2 existing specs fixed (execution pause-visibility assertion, settings modal actually opens from pair detail). Test count grew from ~11 to ~30 e2e tests covering all major user flows: create/delete pairs, assign tasks, full lifecycle, error recovery, plan gate approval, message filters, theme toggle, shortcuts modal, and multi-provider model selection.
- **Unit test coverage expanded to 95%+.** 7 new test files (timeline, pairStatus, helpers, reportExport, useUpdateStore, useLocaleStore, presetUtils) and 6 existing files extended (utils, acceptance, shortcuts, handoffGuard, snapshotDiff, providerResolution). Test count grew from 205 to 320, covering previously untested modules: timeline builder, report export XSS safety, status predicates, store actions, and more.

### Fixed

- **Settings e2e spec was a no-op.** The test early-returned when the Models button wasn't visible (which is always on the dashboard). Now creates a pair first so the button appears.
- **Execution pause test never tested pause.** The "Pause Test" describe block ran a pair to Finished without ever asserting the pause button. Now polls for active status and verifies the button is visible.
- **`execSync` was imported from `node:fs` instead of `node:child_process`** across all e2e specs.

## [2.5.0] - 2026-08-10

### Added

- **Pi Agent CLI provider (`pi`).** The Pair now supports [Pi](https://pi.dev) (earendil-works/pi) as a sixth provider. Turns run via `pi --mode json` which emits structured JSON events; model IDs use `provider/model` format (e.g. `anthropic/claude-sonnet-4`). The `--thinking` flag maps to reasoning effort levels (`off`/`low`/`medium`/`high`/`xhigh`/`max`). Token usage is not yet surfaced by Pi's event stream. Models are discovered via `pi --list-models`.
- **Kiro CLI provider (`kiro`).** The Pair now supports [Kiro](https://kiro.dev) (AWS Kiro CLI) as a seventh provider. Turns run via `kiro-cli chat --no-interactive --trust-all-tools` with plain-text stdout output (same transport pattern as Antigravity). The `--effort` flag maps to reasoning levels (`low`/`medium`/`high`/`xhigh`/`max`). Auth detection checks `KIRO_API_KEY` env var or `kiro-cli whoami`. Models are discovered via `kiro-cli chat --list-models`.
- **Pi session ID extraction.** `extract_session_id` now recognizes Pi's `{"type":"session","id":"..."}` header event so session resume works for Pi pairs.
- **Mock entries for Pi and Kiro** in `detect_all_mock()` so e2e/mock tests can exercise both new providers.

## [2.4.1] - 2026-08-03

### Fixed

- **Codex turns now resume their session.** `extract_session_id` ignored the `thread_id` field on Codex's `thread.started` event, so `codex exec resume <id>` was never used and every Codex turn restarted with an empty context. Mentor ↔ Executor handoffs on Codex pairs now keep conversational continuity like the other providers.
- **Auto-paused pairs can be resumed/retried again.** `pair_resume` and `pair_retry_turn` gated on the manager's `Pair.status`, which is only written on manual pause/resume — automatic transitions (iteration budget exhausted, provider turn errors, plan gate, verdict parse failures) never synced it, so Resume failed with "not in a resumeable state" while the UI showed Paused. Both commands now gate on the broker's live status.
- **Infinite step-loop protection actually fires.** The `step_start` cycle counter lived inside the first-output branch and could never pass 1, so a runaway agent was never terminated. Step-cycle detection now runs on every `step_start` event and kills the process after 50 cycles.
- **Empty mentor review no longer hands off a garbage instruction.** A mentor review turn with no textual output fell through the review branch and handed the placeholder text to the executor as its next instruction; it now pauses for human review like other empty turns.

## [2.4.0] - 2026-07-26

### Added

- **Kimi Code CLI provider (`kimi`).** The Pair now supports Moonshot AI's [Kimi Code CLI](https://github.com/MoonshotAI/kimi-code) as a fifth provider. Turns run via `kimi -p --output-format stream-json` with `--session` resume; model aliases are discovered from `~/.kimi-code/config.toml` (including third-party providers configured in Kimi Code, e.g. GLM or MiMo routes). Kimi model ids stay `kimi/`-qualified in stored pair state because aliases are user-defined and not re-inferable; the backend strips the qualifier at spawn time. Note: `kimi -p` rejects `--plan`, so the Mentor's read-only behavior is prompt-enforced (same as OpenCode), and Kimi's stream emits no token usage, so token counts stay hidden for this provider.
- **`~/.kimi-code/bin` added to PATH fallbacks** so the `kimi` binary is detected when the app is launched from the Dock/Finder.
- **ModelPicker sign-in hints now use the shared provider login map**, which also fixes the previously missing Antigravity (`agy auth`) hint.
- **Kimi e2e coverage.** `detect_all_mock()` now seeds a Kimi profile with a KAT model (`wanqing-streamlake/kat-coder-pro-v2.5`), and a new `e2e/specs/kimi-pair.spec.ts` drives a full mock pair lifecycle with the KAT model selected for both roles.

### Fixed

- **The Appium e2e suite could not run at all.** Four launch blockers fixed: `@wdio/appium-service` was missing from devDependencies; the spec glob resolved relative to the config file (wdio v8+ behavior) and matched nothing; wdio's manually-set `Content-Length` header is rejected by Node ≥ 23's undici ("invalid content-length header") — now stripped via `transformRequest`; and mock-mode env vars never reached the app under test — now injected through the mac2 `appium:environment` capability. `E2E_APP_PATH` lets the suite target a freshly built bundle instead of the installed copy.

## [2.3.2] - 2026-07-13

### Changed

- **Migrated Gemini provider to Antigravity (`agy`).** The legacy Gemini CLI stopped serving requests on 2026-06-18. The backend now targets only the `agy` binary (Google's official successor). CLI args use role-based `--mode` flags: `plan` for the Mentor (read-only) and `accept-edits` for the Executor. Provider metadata (label, login command, install URL) updated throughout.
- **Updated READMEs** (EN / ZH / JA / KO) to reference Antigravity instead of the sunset Gemini CLI.

### Fixed

- **`pair_resume` now enforces strict status check.** The command returns an error if the pair is not `Paused` or `Awaiting Human Review`. Previously, pairs in `Error` state could also be resumed via this path (a side effect of shared validation with `pair_retry_turn`).

### Implemented

- **`pair_retry_turn` command** — retries the current turn for pairs in `Error`, `Paused`, or `Awaiting Human Review` state. Bumps `run_generation` to invalidate stale handoffs from the failed turn.
- **`pair_get_messages` command** — returns the full message history for a pair directly from `MessageBroker`.

## [2.3.1] - 2026-07-03

### Fixed

- **Restored `build/entitlements.mac.plist`** that was accidentally deleted in the 2.3.0 commit. Without this file, `codesign` fails with `cannot read entitlement data`, blocking all macOS release builds.

## [2.3.0] - 2026-07-02

### Security

- **Fixed command injection in `provider_launch_login`.** The Tauri command now accepts a `ProviderKind` enum instead of a free-form shell command string, resolving the arbitrary command execution vector via `osascript`/`sh`/`cmd`.
- **Fixed path traversal in `git_get_file_diff`.** Untracked file reads are now guarded with canonicalization and path-containment checks, preventing `../` escapes from reading arbitrary files.
- **Fixed path traversal in snapshot operations.** Added `validate_pair_id()` to reject non-UUID `pair_id` values, preventing arbitrary file read/delete via crafted paths.
- **Enabled Content Security Policy.** Set a restrictive CSP (`default-src 'self'; script-src 'self'`) that was previously `null`.
- **Scoped filesystem capabilities.** Replaced broad `fs:read-all`/`fs:write-all` permissions with the minimal `fs:allow-write-text-file` scope.
- **Added role validation.** `pair_assign_task` and `kill_process` now reject role strings that are not `"mentor"` or `"executor"`.
- **Capped snapshot JSON reads at 50 MB** to prevent OOM on truncated or maliciously large files.

### Fixed

- **`provider_for_kind()` no longer panics** on unknown `ProviderKind`. Returns `None` and callers handle it gracefully instead of crashing the app.
- **Eliminated mutex poisoning cascade.** All 60+ `.lock().unwrap()` calls across the Rust backend now use `.lock().unwrap_or_else(|e| e.into_inner())`, preventing a single thread panic from permanently bracing all pair operations.
- **Optimized resource monitor.** Replaced `sysinfo::refresh_all()` (which scans every system process) with targeted `refresh_processes()` for only the tracked PIDs.
- **Eliminated redundant `pair:state` emissions.** The 5-second monitor tick now uses a state signature to skip emitting when nothing changed.
- **Fixed non-atomic writes** in `worktree_manager.rs` (`.git/info/exclude`) and `report_generator.rs` (session reports) via temp-file + rename pattern.
- **Fixed weak ID generation.** Replaced `Math.random().toString(36).substring(7)` with `crypto.randomUUID()` throughout the store.
- **Fixed modal focus management.** `GlassModal` and `ConfirmModal` now implement focus traps (save/restore focus, Tab wrapping) for keyboard and screen-reader accessibility.
- **Fixed PresetCard keyboard accessibility.** Changed from `<div onClick>` to `<button>` with `aria-pressed`.
- **Fixed `PairOperationsPanel` model picker desync.** Local state now re-syncs when the pair's models change externally.
- **Fixed `loadAllPairs` double-fire in React StrictMode** via cancellation guard.
- **Fixed `App.tsx` shortcuts re-registration** by wrapping handlers in `useCallback` and shortcuts array in `useMemo`.

### Changed

- **Optimized frontend re-render performance.** Hoisted `MarkdownContent` components object to module level, wrapped `MessageCard`/`TokenChip` in `React.memo`, and converted three modal components to individual Zustand selectors.
- **Added listener teardown API.** `usePairStore` now exposes `teardownListeners()` for proper IPC listener cleanup.

## [2.2.7] - 2026-06-24

### Removed

- Deleted unused renderer components (`OnboardingWizard`, `SessionRecoveryModal`, `ActivityIndicator`, `DashboardEmptyState`, `IntentChip`, `Versions`, `GlassCard`) and hooks (`useMinimumVisibleText`, `usePrevious`) that were no longer referenced anywhere in the app.
- Dropped unused runtime dependencies `recharts`, `class-variance-authority`, and `geist`, trimming install and bundle size.
- Removed dead code: the `AssignTaskInput`/`RecoverableSessionSummary` types and renderer-side `DetectedProviderProfile`, the unused `isUnlimitedIterations` helper, orphaned Framer Motion variants, and stale CSS keyframes.

### Changed

- Tightened module encapsulation across `lib/`, `store/`, and `types.ts` by converting internal-only symbols from `export` to module-private.
- Refactored the Rust backend with no behavior change: a bundled `ActivityUpdate` struct in `message_broker.rs`, `strip_prefix`-based checklist parsing in `context_bridge.rs`, and a shared `TimedCache` type alias in `stubs.rs`.
- Documented the Pair Code terminal CLI in the README with a new "Choose Your Interface" section.

## [2.2.6] - 2026-06-22

### Fixed

- **`now_millis()` no longer panics on pre-epoch clocks.** A misconfigured system clock (VM resume, NTP correction) could crash the entire backend. Now uses `unwrap_or_default()`.
- **Handoff events are no longer processed on errored pairs.** The handoff guard now ignores events when a pair is in `Error` status, preventing unwanted agent turns on already-errored pairs.
- **`retryTurn` no longer causes unhandled promise rejections.** Added proper try/catch with error state, matching all other store actions.
- **`FileMention` and `SkillMention` no longer leak `setTimeout` callbacks.** Timer cleanup prevents React state updates on unmounted components.
- **`SkillPicker` no longer crashes in dev (non-Tauri) mode.** Switched from raw `invoke()` to the `window.api` wrapper with runtime guards.
- **Mock API no longer returns mutable references.** `checkState` and `listBranches` now return shallow copies, preventing callers from corrupting mock data.
- **`Versions` component handles `getVersion()` failures gracefully** instead of leaving an unhandled rejection.
- **`handleOpenConfig` in OnboardingWizard catches errors** instead of propagating unhandled rejections.
- **Provider inference matches future OpenAI model prefixes** (`o4`, `o5`, …) via regex instead of hardcoded `o1`/`o3` strings.
- **Eliminated 3 duplicate timestamp code paths** in `process_spawner.rs` that each carried an independent `.unwrap()` panic risk; now all use the shared `now_millis()` utility.

### Changed

- Removed dead `getRoleColors()` helper (leftover from earlier design iteration).
- Moved `isMac`/`cmdKey` to module-level constants in `App.tsx` (were recomputed on every render).
- Removed unused `isCompactLayout` prop chain and associated viewport-height resize listener from `OnboardingWizard`.

## [2.2.5] - 2026-06-22

### Fixed

- **Renamed files now show their diff.** Git reports a rename as `old -> new`; the file tracker stored that entire string as the path, so clicking a renamed file showed "No changes to display". It now records the destination path and the diff resolves correctly.
- **Exported HTML reports sanitize agent output.** The session-report export rendered model/agent markdown through an unsanitized converter, so raw `<script>` / `<img onerror=…>` markup or `javascript:` links in agent output could execute when the saved report was opened in a browser. Raw HTML is now escaped and script-bearing URL protocols are neutralized.
- **Activity stall monitor survives a backward clock jump.** A wall-clock step backward (NTP correction, VM resume) could underflow the stall timer — reporting a bogus multi-century "stalled" warning, or panicking in debug builds and poisoning the shared state lock. Elapsed time is now computed with saturating subtraction.
- **Deleting a pair always clears its session snapshot.** A repeated delete could return early and leave the snapshot orphaned on disk; cleanup now always runs.
- **Viewing task history no longer crashes when the pair was just deleted**, and model loading no longer throws if the cached-models response is empty or not an array.
- **Acceptance cards no longer show "NaN%."** A non-numeric confidence value is now rejected by the display fallback instead of rendering as `NaN`.
- **`@file` mentions no longer match path prefixes.** Mentioning `@lib/api-v2` no longer also attaches an unrelated `@lib/api` file whose path is a prefix of the mention.
- **Fixed stray React state updates and a leaked update listener** when the file-mention, skill-mention, and recent-activity panels (or the app shell) unmount while an async load is still in flight.

### Changed

- Internal cleanups (no user-facing behavior change): extracted a unit-tested `git status --porcelain` parser, de-duplicated the model-resolution helpers, removed a dead diff branch, and hoisted a render-defined component to module scope. Adds 8 regression tests.

## [2.2.4] - 2026-06-17

### Added

- **Plan-approval gate (human-in-the-loop review).** A new per-pair toggle in the Create Pair modal pauses the workflow after the mentor's plan — before the executor starts — at an "Awaiting Human Review" checkpoint. A plan-review bar lets you **Approve & start** (releases the plan to the executor) or **Send back** with optional notes (the mentor re-plans, threading your feedback into the prompt). Your decision is recorded as a visible message in the conversation, a rejected plan re-plans rather than being mistaken for a review verdict, and the setting persists across restarts via session snapshots. If you navigate to an archived run while a plan is waiting, a banner offers a one-click return. Localized for English, Chinese, Japanese, and Korean.

## [2.2.3] - 2026-06-15

### Added

- **Keyboard shortcuts cheat-sheet.** Press `Shift+?` (or click the keyboard icon in the title bar) to open a lightweight overlay listing every active shortcut with its platform-aware key combo. Shortcut descriptions are localized (English, Japanese, Korean, Chinese). A new `formatShortcutParts` helper renders each modifier and key as a separate `<kbd>` token, and symbol keys like `?` no longer show a redundant `⇧` prefix.

## [2.2.2] - 2026-06-14

### Added

- **Provider Sign In and Install guidance in onboarding.** When a CLI tool is installed but not authenticated — or not installed at all — the first-run onboarding screen now shows a per-provider card with a one-click **Sign In** button (opens a terminal running the provider's login command) or an **Install** button (opens the download page). The `Provider` trait gained `login_command()` and `install_url()` methods, each implemented for Claude Code, Codex, Gemini (agy / legacy aware), and OpenCode. A new `provider_launch_login` Tauri command opens the system terminal cross-platform (Terminal.app on macOS, gnome-terminal/konsole/xterm on Linux, cmd on Windows).
- **Auth-missing hint in the model picker.** When a provider has models locked behind authentication, the picker now shows a compact "N more models available after signing in" row with an inline Sign In link, so users discover hidden models without leaving the picker.

## [2.2.1] - 2026-06-14

### Changed

- **Conversation feed is now a single left-aligned column.** Mentor and executor turns previously sat on opposite sides as left/right chat bubbles; they now share one left-aligned column distinguished by a role-colored left accent border (mentor / executor / human). Long, mixed transcripts read more clearly and stay legible on narrow windows.
- **Provider backend refactored into a `Provider` trait (internal).** Per-provider behavior — CLI args, token extraction, detection, and model metadata — for opencode, Codex, Claude Code, and Gemini moved out of `process_spawner`/`provider_adapter` into dedicated modules under `src-tauri/src/providers/`, with `provider_adapter` kept as a thin compatibility facade. No user-facing behavior change; adding a provider is now a self-contained module.

### Fixed

- **Updating a pair's model now sends the bare model ID the CLI expects.** The picker uses qualified IDs such as `claude/claude-haiku-4-5`; applying a model change to an existing pair now strips the `claude`/`codex`/`gemini` prefix before it reaches the backend (OpenCode `provider/model` IDs are left intact), preventing a mismatched or unrecognized ID on model swaps.
- **Onboarding shows the current brand icon.** The first-run onboarding header displayed the retired icon; it now uses the current robots logo, matching the app icon and README.

### Removed

- Orphaned old-brand icon assets (`build/icon.*`, `resources/icon.png`, `resources/the-pair-icon-1.png`) and the unused `scripts/generate-ico.cjs` helper.

## [2.2.0] - 2026-06-14

### Added

- **Unified model picker that merges routes.** The same model reachable through more than one route — a native CLI _and_ OpenCode, or different plans/keys — now collapses into a single entry in the picker instead of appearing as near-duplicate rows. Selecting a multi-route model reveals a nested route sub-picker so you choose _how_ to run it (e.g. "Claude Code login" vs "OpenAI API key"), and the last route you used for each role is remembered. Merging is driven by a backend `canonicalKey` (`brand::normalized-model`, with provider prefixes and trailing date stamps stripped), so `claude-sonnet-4-5` and `claude-sonnet-4-5-20250929` collapse onto one entry while genuinely different versions (4-5 vs 4-6) stay apart. When there's no remembered route, plan-included native routes are preferred over pay-as-you-go OpenCode so you don't accidentally spend on an API key.
- **Keyboard focus rings.** A crisp accent ring now appears for keyboard and assistive-tech navigation (`:focus-visible`) on buttons, links, and list rows that previously had no focus affordance; pointer clicks stay ring-free.
- **Animated, accessible modals.** `GlassModal` and `ConfirmModal` now animate in (honoring `prefers-reduced-motion`) and expose proper `role="dialog"`, `aria-modal`, and `aria-label`.

### Changed

- **Reasoning effort is now inline and route-aware.** The effort control lives inside the model picker as a segmented selector sourced from the currently selected route, replacing the standalone picker. Antigravity bakes effort into the model name ("Gemini 3.5 Flash (Low/Medium/High)"), so those rows now collapse onto one model with the effort offered as a sub-control; Codex o-series still passes effort through as a runtime flag. Medium is the default when a route exposes the axis.
- **Acceptance verdict and next action are now independent axes.** A mentor's `verdict` ("pass"/"fail") judges the executor's latest output, while `nextStep.action` ("continue"/"finish") tracks whether the whole task is done. Previously a "pass" was forced to pair with "finish", which derailed multi-step tasks — a correct intermediate step had to be mislabeled "fail" just to keep the loop running. A good step with work remaining is now legitimately "pass" + "continue" with the next instructions; "fail" + "finish" is still rejected (it would leave the loop with no actionable next turn). The mentor prompt explains the two axes, and the console now renders whatever structured verdict the mentor produced instead of falling back to raw JSON on a contract mismatch.
- **OpenCode model list is de-noised.** OpenCode mirrors the entire models.dev catalog plus any provider you hold a key for; unauthenticated rows you can't actually run are now filtered out so they no longer bury the native providers. A model offered by both a native CLI and OpenCode is no longer dropped — both routes survive and merge into one picker entry (see above). Native CLIs still surface their unavailable rows so you can see _why_ an installed CLI isn't usable yet.

### Removed

- **Standalone `ReasoningEffortPicker` component.** Reasoning effort is now part of the model picker itself, sourced from the selected route.

## [2.1.0] - 2026-06-13

### Added

- **Antigravity CLI (`agy`) now backs the Gemini provider**, with automatic fallback to the legacy `gemini` CLI. The legacy Gemini CLI stops serving requests on 2026-06-18, so The Pair now prefers `agy` when installed (discovered via `agy models`), runs it with `--dangerously-skip-permissions` (no approval prompts), and only falls back to `gemini` when `agy` is absent. Antigravity model display names (e.g. "Gemini 3.5 Flash (Low)") are routed correctly alongside canonical lowercase ids.
- **Unlimited iteration budget.** A `maxIterations` of `0` now means no cap: the progress bar shows `∞`, the "nearing limit" banner is suppressed, and a `0` budget never auto-pauses. Pairs that should run unbounded no longer hit a false limit.
- **Context-aware "New Task" button in pair sessions.** The top-right chrome button was a duplicate "New Pair" that stayed a create action even inside a session. It now hides on the dashboard (the sidebar remains the single create entry) and, inside a session, becomes a prominent "New Task" button that opens the assign-task modal for the selected pair as a fresh task. It is disabled while the pair is busy to avoid losing in-flight work, and `Cmd/Ctrl+N` is context-aware too.

### Changed

- **Reasoning-effort control is now provider-aware.** Claude Code (2.1.x), the Gemini CLI, and `opencode` expose no CLI flag for reasoning/thinking effort — injecting one hard-crashes the Claude turn or is silently ignored — so the control is hidden for them. Codex configures reasoning via `-c model_reasoning_effort=` (the removed `--reasoning-effort` flag now errors out). Only Codex o-series models offer the control.
- **Codex sandbox is now per-role.** The mentor runs read-only (the CLI default) while the executor gets workspace-write, so the executor can actually apply edits in the worktree instead of silently failing.

### Fixed

- **Claude Code error results no longer look like success.** A `result` event with `subtype: "error"` / `is_error: true` (including permission denials) now surfaces as a hard Error with its detail, instead of leaking the (usually empty) result text into the conversation and never entering Error.
- **Codex token usage now flips live.** `turn.completed` (with `input_tokens`/`output_tokens`) is classified as the terminal/final usage event, so the UI token chip updates instead of staying on a spinner.

## [2.0.3] - 2026-06-05

### Fixed

- **`opencode` CLI no longer goes undetected on macOS/Linux:** `~/.opencode/bin` is now included in the fallback PATH directories used to locate provider CLIs. Previously, when `opencode` was installed to its default per-user location and not present on the inherited PATH, the app failed to find the binary (and its model catalog). Thanks @fxricky (#6).

## [2.0.2] - 2026-05-26

### Fixed

- **Acceptance checks no longer fight text-only turns:** `git diff --check`, `npm run typecheck`, and `npm run test` are now skipped when the executor produced no file modifications. Previously a smoke greeting or text-only diagnostic would still trigger `git diff --check`, and any environment-level failure (e.g. exit 129 from a signal kill) was reported to the mentor as a hard `failed`, costing ~1K tokens per iteration to explain away.
- **`git diff --check` env failures are no longer treated as bugs:** spawn errors, signal kills (exit > 128), and "not a git repository" stderr are now reported as `Skipped` instead of `Failed`. Real whitespace errors (exit 1/2) still surface as `Failed`.
- **Dev-smoke detection is more forgiving:** `is_dev_smoke_greeting_output` now matches paraphrased forms ("Send Greeting 1/3", "Greeting 1/3 received", "Acknowledged: Greeting 2/3") so a real executor CLI that echoes the mentor's instruction wording instead of the bare greeting still skips code-quality checks.
- **Executor re-anchored to original task on follow-up turns:** `buildExecutorAcceptanceFollowupPrompt` now appends an `ORIGINAL TASK` section before the adjustments list so multi-iteration runs don't drift into responding only to the latest instruction.

### Added

- **Hidden-message indicator in pair console:** When consecutive messages from the same role/iteration get collapsed, the console now shows "+ N earlier messages hidden" so users know content was suppressed rather than silently lost. New `collapseWithDropCounts` helper in `consoleMessages.ts` powers this.
- **Iteration-limit approaching warning:** New banner in `IterationProgress` warns when a pair is nearing its iteration budget, with hint to narrow scope or stop the turn before the auto-pause kicks in.
- **Stop turn button + running input hint:** Pair console now exposes a Stop Turn action and surfaces "Pair is running — pause first to queue a new task" when input is disabled mid-run.
- **Models-panel queue state:** Model changes mid-run now show as `queued`/`in use` badges with copy clarifying that updates apply to the next task, not the running turn (`saveActionRunning`, `savedQueued`, `modelsUpdateHintRunning`).
- **Status label localization:** All `PairStatus` values (Idle/Mentoring/Executing/Reviewing/Paused/Awaiting Human Review/Error/Finished) are now i18n keys with translations for en/zh/ja/ko.
- **Acceptance details toggle:** New show/hide controls on `TurnCardView` to reveal full acceptance reports and step lists on demand.
- **`.github/` polish:** Added `FUNDING.yml`, issue template `config.yml`, and social-preview image; refreshed `build-signed-mac.yml` workflow.
- **README and package.json keywords** expanded for discoverability (claude, codex, gemini, copilot-alternative, rust, react, etc.).

## [2.0.1] - 2026-05-18

### Added

- **Skill discovery:** Backend module scans project directories for `.md` skill files with YAML frontmatter, exposing them to task assignment flows.
- **Boot splash:** New `BootSplash` component with animated loading screen shown during app initialization.
- **Startup hero:** `StartupHero` component displayed after boot splash while the main UI hydrates.
- **Skill mentions:** `SkillMention` component and `skillMentions.ts` library for rendering skill references in messages.
- **File mentions:** Enhanced `FileMention` component and `fileMentions.ts` library with improved popover positioning and modal stacking.

### Changed

- **Dashboard:** Updated layout and styling with improved pair list rendering and dashboard state management.
- **PairConsole:** Refined console output rendering and message classification for better readability.
- **App shell:** Restructured `App.tsx` to integrate boot splash and startup hero into the initialization flow.
- **AssignTaskModal & CreatePairModal:** Updated to support skill file selection and improved form layouts.
- **CSS tokens:** Added 212 lines of new theme tokens and utility styles in `main.css` for boot splash and startup animations.
- **Locales:** Updated Chinese, Japanese, Korean, and English translations for new UI strings.
- **Documentation:** Updated project documentation in README.md.

## [2.0.0] - 2026-05-17

### Added

- **Unified Pair Console:** Replaced the split PairDetail view with a new `PairConsole` component that merges the agent console, timeline, and activity tracking into a single scrollable feed.
- **System Banner:** New `SystemBanner` component for surfacing app-wide notifications and alerts.
- **Dashboard Operations Panel:** Replaced the recent activity sidebar with a live operations summary showing attention items, running pairs, resource load, workspaces, and changed files.
- **Pair Cards:** Added compact per-pair metrics for turns, CPU, memory, and modified files directly in the pair list.
- **Dashboard Insight Panel:** New `DashboardInsightPanel` for contextual tips and guidance.
- **Empty State Guide:** New `EmptyStateGuide` with step-by-step onboarding for first-time users.
- **Terminal Components:** New `TerminalBlock`, `TerminalDivider`, and `TerminalEventRow` for structured terminal-like output rendering.
- **Handoff Prompts Library:** New `handoffPrompts.ts` module for structured agent handoff messages.
- **Sound Cue System:** New `pairSoundCue.ts` for contextual audio feedback during pair runs.

### Changed

- **Major UI Redesign:** Comprehensive visual overhaul of all components with improved glass-morphism effects, refined spacing, and consistent dark/light theme tokens.
- **App Chrome:** Updated window chrome with new logo, refined title bar, and streamlined controls.
- **Dashboard Layout:** Restructured from sidebar-heavy design to a card-based grid with responsive stat cards.
- **Activity Tracking:** `ActivityIndicator` and `ActivityItem` components redesigned for better clarity and visual hierarchy.
- **Message Cards:** `MessageCard` and `TurnCardView` simplified for better readability and reduced visual noise.
- **Timeline Panel:** `TimelinePanel`, `TimelineEventItem`, and `TimelineIterationGroup` refined for cleaner iteration grouping.
- **Status Badge:** `StatusBadge` updated with new color variants and improved accessibility.
- **Locale Persistence:** Language preference now persists across sessions via `useLocaleStore`.
- **Glass UI Components:** `GlassButton`, `GlassCard`, `GlassModal`, and `StatCard` updated with refined tokens and animation variants.
- **Resource Meter:** `ResourceMeter` improved with better compact mode and label hiding.
- **Acceptance Messages:** `AcceptanceMessageBody` updated for cleaner mentor verdict rendering.

### Removed

- **PairDetail Component:** Deleted the legacy `PairDetail.tsx` in favor of the unified `PairConsole`.
- **ToolCallSteps Component:** Removed `ToolCallSteps.tsx` as cognitive event visualization is now handled inline.

### Fixed

- **Dashboard Create Action:** Moved the new-pair call to action into the pair list area and removed the dead floating action menu entries.
- **Persisted Status Handling:** Normalized restored pair statuses before rendering so older snapshots do not create invisible dashboard groups.
- **Claude Output Capture:** Captured assistant text blocks when Claude events do not include a final result payload, preserving visible mentor output in the console.
- **Acceptance Parsing:** Improved robustness of mentor acceptance report parsing for edge cases in JSON extraction.
- **E2E Selectors:** Updated e2e helper selectors to match the new component structure.

## [1.4.5] - 2026-05-11

### Added

- **Dashboard operations panel:** Replaced the recent activity sidebar with a live operations summary showing attention items, running pairs, resource load, workspaces, and changed files.
- **Pair cards:** Added compact per-pair metrics for turns, CPU, memory, and modified files directly in the pair list.

### Fixed

- **Dashboard create action:** Moved the new-pair call to action into the pair list area and removed the dead floating action menu entries.
- **Persisted status handling:** Normalized restored pair statuses before rendering so older snapshots do not create invisible dashboard groups.
- **Claude output capture:** Captured assistant text blocks when Claude events do not include a final result payload, preserving visible mentor output in the console.

## [1.4.4] - 2026-05-02

### Fixed

- **CreatePairModal layout:** Added max-height with scrollable content area so the "Create Pair" button is always visible regardless of content length. Form content now scrolls independently of fixed footer buttons.
- **ModelPicker dropdown positioning:** Dropdown now consistently renders at the bottom of the card regardless of recent model count. Removed forced equal-height grid stretching that caused overlap when one card had more recent models than the other.
- **ModelPicker spacing:** Fixed spacing between recent model grid and dropdown selector when 3+ recent models create a third row.
- **PresetPicker border conflict:** Removed `ring-2 ring-primary/40` from selected preset card that created double-border visual conflict with the container.
- **BranchPicker colors:** Replaced hardcoded `text-slate-400/500` with theme-aware `text-muted-foreground` for proper light/dark mode visibility.
- **Pair card visibility:** Redesigned pair list cards from transparent (`border-transparent`) to glass-card style with visible border and background, making them clearly distinguishable on the dashboard.

## [1.4.3] - 2026-04-29

### Fixed

- **Complete CJK i18n coverage:** Replaced 60+ hardcoded English strings across 8 components (`PairDetail`, `OnboardingWizard`, `TaskHistoryPanel`, `TimelinePanel`, `ErrorDetailPanel`, `ActivityIndicator`, `TurnCardView`, `UpdateControls`) with `react-i18next` translations. All UI labels, buttons, status text, empty states, and error messages now fully support Chinese, Japanese, and Korean.

## [1.4.2] - 2026-04-29

### Fixed

- **Intent chips not showing:** Fixed two issues blocking cognitive event display. (1) Opencode's `"stream"` and Codex's `"message"` event types were not recognized by the pattern matcher in `process_spawner.rs` — added them to the content/reasoning branch. (2) The fallback `else` branch in the first-output handler did not create any cognitive event, so unrecognized event types left the turn with zero cognitive events — now always emits a generic "Processing" reasoning event as a safety net.
- **"— tok" placeholder:** Token chip no longer renders with a dash when no token data is available yet. The chip is hidden until the first token count arrives, eliminating visual noise on fresh turns.

## [1.4.1] - 2026-04-29

### Fixed

- **Token tracking:** Enhanced input token support and comprehensive reporting metrics across the UI and export modules. Token usage now shows complete input/output breakdown in timeline, turn cards, and run reports.

## [1.4.0] - 2026-04-29

### Added

- **Cognitive transparency:** Real-time intent chips and tool call visualization so you can see exactly what the AI agent is doing.
- **Intent chip:** Floating indicator in the live turn card showing the agent's current intent (分析中 / 编写中 / 验证中 / 审查中 / 等待中 / 处理错误) with animated icons.
- **Tool call steps:** Expandable step-by-step visualization of all tool calls (bash/read/write/search) with status indicators (pending/running/completed/error).
- **Reasoning events:** Agent reasoning steps captured from content blocks and thinking signals, rendered alongside tool calls.
- **Cognitive event tracking:** New `CognitiveEvent` data model flowing from Rust backend through Tauri events to the frontend, stored on `TurnCard` for turn-scoped lifecycle.

### Fixed

- **Task History layout:** Duration text and restore button no longer overlap — added spacing via `mr-6` and `marginRight` offset.
- **Console executor cards:** Executor messages containing handoff prompt markers are now correctly rendered — `isTechnicalHandoff` filter excludes executor messages, and `stripSystemPrompt` extracts actual response content from handoff-prompt-wrapped messages.
- **Infinite re-render loop:** Fixed React infinite re-render caused by Zustand selector returning new array references — cognitive events moved from `Pair` (pair-scoped) to `TurnCard` (turn-scoped), eliminating the selector entirely.

## [1.3.14] - 2026-04-28

### Changed

- **Flat iteration budget:** Replaced the adaptive file-count-based budgeting system with a flat default of 20 iterations per pair run. The complex tiered system (None=1, Simple=3, Medium=6, Complex=10) was over-engineered for a human-in-the-loop workflow where resume is the intended escalation path.
- **Iteration limit enforcement simplified:** Removed the `adaptive_budget` state field and the `.max(20)` floor. The budget now respects the user's configured `maxIterations` directly, allowing intentional low-budget runs (e.g., smoke tests with 3 iterations) without override.
- **Pause message wording:** Updated the budget exhaustion message from "Agent reached iteration budget" to "Reached iteration limit" with clearer next-step guidance (continue, assign new task, or finish).

### Removed

- **`adaptive_stop.rs` module:** Deleted the entire weighted file complexity scoring system (180 lines). It was never fully integrated — adaptive budgets were computed but the enforcement used a separate inline check.
- **`ScopeDrift` pause reason:** Removed the scope drift detection that paused pairs when executors modified files outside the mentor's plan. It produced false positives on legitimate refactors and was never a stable feature.
- **Dead code:** Removed unused `HandoffContext` and prompt formatting functions from `context_bridge.rs`, unused `check_review_quality` from `quality_gate.rs`, unused `set_pause_message` and `set_adaptive_budget` from `message_broker.rs`, and the `pause_message` field from `PairState`. Also deleted a stale `docs/ux-optimization-checklist.md`.

### Fixed

- **Resume iteration bug:** `restore_session` now calls `resume_run` instead of `prepare_run`, fixing incorrect iteration increments when restoring paused mentor review turns. Previously, restoring a review turn would bump the iteration counter, making the progress display inaccurate.
- **Resume stale handoff race:** `pair_resume` now increments `run_generation` before spawning the resumed turn. This ensures the stale handoff guard correctly rejects any late events from pre-pause turns that could trigger unwanted additional turns.
- **Frontend default budget:** Changed the frontend fallback from `9999` to `20` in `usePairStore` so new pairs display the correct default. (Existing pairs created before this change retain their original `maxIterations` value from their snapshot.)

## [1.3.13] - 2026-04-27

### Added

- **File diff viewer:** Click any changed file in the pair detail view to open a `FileDiffModal` showing a side-by-side git diff (staged + unstaged). Backend `git_get_file_diff` Tauri command walks the git_tracker to compute unified diffs.
- **Global keyboard shortcuts:** Registered platform-agnostic shortcuts for common actions (new pair, toggle pair settings, focus console, mute/unmute sounds). Visible shortcut labels added to toolbar buttons.
- **Sound feedback system:** Rewrote sound module with HTML Audio + Web Audio fallback. Added finish chime, error alert, and pause-confirm sounds. Mute toggle in app chrome, preloaded on app mount.
- **i18n READMEs:** Added Chinese (README.zh.md), Japanese (README.ja.md), and Korean (README.ko.md) translations with language switch links.

### Fixed

- **Step cycle detection:** Added per-turn step cycle counter (max 50 cycles) that terminates the agent process if it enters an infinite step loop, preventing CPU exhaustion.
- **Mentor iteration limit:** Extended the max-iterations check to mentor turns (previously executor-only) so both agents respect the iteration cap.
- **Onboarding wizard stall:** Reset `isCheckingProviders` loading state when models are already cached, preventing a perpetual spinner.
- **Audio context resume:** Resume suspended Web Audio context before playing the finish chime so sound works after browser autoplay policy blocks.
- **Diff modal accuracy:** Use `git diff HEAD` instead of `git diff` so staged changes are included alongside unstaged modifications.

## [1.3.12] - 2026-04-26

### Fixed

- **Startup responsiveness:** Rendered the app shell immediately during startup instead of holding a blank window while initial IPC calls complete.
- **Provider model loading:** Load cached model data first, then refresh provider/model detection in the background so startup is no longer gated on CLI scans.
- **Provider probe stalls:** Added bounded CLI probe timeouts and parallel provider detection to reduce startup stalls when provider commands are slow.

## [1.3.10] - 2026-04-23

### Fixed

- **OpenCode detection on Linux (.deb installs):** Added `~/go/bin` to the fallback PATH directory list so that `opencode` installed via `go install` is correctly detected even when the app is launched from a `.desktop` file with a minimal inherited PATH (#4).

## [1.3.9] - 2026-04-10

### Added

- **Stalled activity detection**: New `stalled` activity phase for agents that haven't updated in over 60 seconds, with visual indicator in StatusBadge and ActivityIndicator.
- **Process termination**: Backend support for gracefully terminating running pair processes with cleanup, preventing zombie processes when stopping or deleting pairs.
- **Turn card tracking**: Improved turn card state tracking with stall detection and proper phase transitions in the frontend store.

### Changed

- **Dashboard visual polish**: Refined spacing scale consistency (gap-2/3/4), standardized badge typography to text-[10px] with refined tracking, and improved card layout alignment with grid-aligned min-height.
- **Color palette migration**: Migrated from zinc to slate color palette across BranchPicker, TokenChip, and ResourceMeter for improved UI consistency with the rest of the app.
- **UI localization**: Localized remaining Chinese comments and labels to English in Dashboard, AppChrome, and ResourceMeter components.
- **Dark mode refinements**: Added proper dark mode variants for all status badge and model indicator colors for improved contrast.

### Fixed

- **Activity indicator positioning**: Fixed layout positioning for ActivityIndicator component to prevent overflow in constrained spaces.

## [1.3.8] - 2026-04-07

### Fixed

- **Update notification overflow**: Removed release body from update notification message to prevent UI overflow with long changelogs.

## [1.3.7] - 2026-04-07

### Added

- **Geist font integration**: Added Geist font family support and updated design system tokens and animations for a more polished visual identity.
- **Auto-generate default config**: Default configuration file is now auto-generated on first run, reducing manual setup.
- **Dashboard pair container UI**: New dashboard and message UI components for pair container management.
- **Project cleanup script**: Added a cleanup script to remove build artifacts and temporary files.

### Changed

- **CSS layer organization**: Wrapped base styles in a CSS layer and removed redundant box-sizing and font-family declarations.
- **UI spacing consistency**: Refined padding and component styling across the dashboard and app chrome for a more cohesive layout.
- **Default config simplification**: Simplified default configuration structure and implemented Claude model ID validation with proper display name formatting.
- **Onboarding wizard**: Updated button visibility logic to reflect auto-generated config availability.

### Fixed

- **Release tag detection**: Fixed version tag detection by using full git fetch instead of shallow fetch.
- **Duplicate release prevention**: Removed workflow_dispatch bypass in the release workflow to prevent duplicate GitHub releases.

## [1.3.6] - 2026-04-05

### Added

- **Preset picker**: New `PresetPicker` component with categorized preset cards (bug-fix, refactor, feature, hardening), popover details, and inline preset selection for pair creation, onboarding, and task assignment flows.
- **Preset utilities**: New `presetUtils` module with category/icon/color mapping and `usePresets` hook for loading and selecting pair configuration presets.
- **Token usage in session snapshots**: Session snapshots now capture and persist token usage data for each pair run.
- **Expandable markdown in report exports**: Report exports now render markdown content in expandable sections for cleaner long-form output.

### Changed

- **Create Pair modal**: Simplified the preset selection flow — removed the preset/custom toggle and now show the `PresetPicker` directly.
- **Assign Task modal**: Removed the "Reuse this pair container" info card to reduce visual clutter.
- **Spec initialization**: Simplified spec initialization logic when selecting presets by removing legacy template stripping.

### Fixed

- **Preset duplication**: Selecting a preset no longer duplicates model configuration when re-selecting or switching presets.
- **Model dropdown light theme visibility**: Fixed text contrast in the model dropdown picker under light theme.

### Added

- **Timeline panel**: New timeline view showing pair run events (mentor plans, executor results, reviews, handoffs) with timestamps, durations, and token usage in a vertical timeline layout.
- **Run report export**: New report generation module for exporting pair run summaries and timelines.
- **Run generation counter**: Monotonically increasing generation counter per pair run prevents stale spawned tasks from emitting handoff events after their process was killed.

### Changed

- **Acceptance risk classification**: Simplified backend-only risk classification — any backend file change now qualifies as medium risk regardless of frontend presence.
- **Task assignment flow**: New runs now stop existing pair processes and reset the message broker session before starting, ensuring a clean state.
- **Assign Task modal**: Improved modal layout with scrollable content area and fixed action bar for longer task specs.
- **Process event filtering**: `tool_result` events are no longer filtered as noise in final event processing.

### Fixed

- **Acceptance verdict parsing**: Mentor review now handles verdict parse failures gracefully — pauses after repeated failures instead of hanging or proceeding with an invalid state.

## [1.3.4] - 2026-04-02

### Changed

- **Create Pair model picker layout**: Widened the Create New Pair modal and made the mentor/executor model cards stack on narrower widths so the picker UI has enough room instead of appearing squeezed.
- **Model option readability**: Increased spacing, padding, and text sizing across recent-model chips, the selected-model trigger, and dropdown search/results rows for a cleaner, easier-to-scan selection flow.

### Fixed

- **Duplicate-looking model labels**: Simplified secondary metadata in model dropdown rows so options no longer appear to repeat the model name beneath the primary title.
- **Cramped recent models in cards**: Switched card-mode recent models to a single-column layout so longer model names and provider labels no longer collide.
- **Release test runner**: Updated the JavaScript test script to load TypeScript tests through `tsx`, so local release checks and GitHub Actions can execute the existing `.ts` test suite instead of failing on file extension errors.

## [1.3.3] - 2026-04-02

### Changed

- **Console message classification**: Mentor acceptance verdicts are now recognized even when JSON is embedded in surrounding text, so archived turn cards and the live console consistently render review output as acceptance messages instead of generic plans.
- **Interactive affordances**: Buttons, modal backdrops, and picker controls now consistently show pointer cursors across the app for clearer click targets.

### Fixed

- **Paused handoff guard**: Handoff events are now ignored when a pair is already paused, preventing accidental extra turns after manual pauses or iteration-limit pauses.
- **Resume review fallback**: Restored review sessions now fall back to the task spec when no prior executor output is available, avoiding empty mentor review prompts.

## [1.3.2] - 2026-03-31

### Fixed

- **Cross-platform provider detection**: Fixed CLI tool discovery on Windows and macOS when launched from GUI contexts (Dock, Finder, Explorer). Previously only Codex was detected; Claude and OpenCode are now correctly discovered.
- **PATH fallback directories**: Added Windows npm install locations (`%APPDATA%\npm`, `%LOCALAPPDATA%\npm`) and Unix user bin directories (`~/.local/bin`, `~/.npm-global/bin`, `~/.volta/bin`, NVM version dirs) to PATH fallback list.
- **Binary discovery**: Added `.cmd`/`.exe`/`.bat` extension checks for Windows npm shims, enabling detection of `claude.cmd`, `opencode.cmd`, etc.
- **OpenCode auth path**: Fixed OpenCode auth.json path resolution on Windows to use `%APPDATA%\opencode\auth.json`.
- **Environment variable passthrough**: All CLI child processes now explicitly receive `HOME`, `USERPROFILE`, `APPDATA`, and `LOCALAPPDATA` environment variables, ensuring config files are discoverable regardless of GUI app environment isolation.
- **Claude credential fallback**: Added file-based auth detection for Claude using `~/.claude/.credentials.json` and Windows AppData paths when `claude auth status` subprocess fails.

### Changed

- **Dynamic model discovery**: Replaced hardcoded model catalogs with dynamic discovery from config files, CLI help output, and session history for all providers (Claude, Codex, Gemini, OpenCode).
- **Gemini event parsing**: Added structured text extraction for Gemini's `candidates`, `serverContent`, and `modelTurn` event formats.
- **Noise filtering**: Improved plain output filtering to skip punctuation-only protocol artifacts.

## [1.3.1] - 2026-03-31

### Added

- **Branch conflict detection**: Prevents creating pairs on branches already used by another active pair, eliminating worktree conflicts.
- **Worktree cleanup on failure**: If broker initialization fails during pair creation, the newly created worktree is automatically deleted to prevent orphaned directories.
- **BranchPicker "current" badge**: Visual indicator showing which branch is currently checked out in the repository.
- **Remote branch filtering**: Remote branches that have a corresponding local branch are now hidden from the BranchPicker to reduce clutter.
- **`extractErrorMessage` utility**: Centralized error message extraction helper in `utils.ts` for consistent error handling across the app.

### Fixed

- **Worktree creation for current branch**: Fixed worktree creation logic when selecting the currently checked-out branch; now uses `--detach` flag to avoid "git worktree add" failures.
- **Worktree deletion**: Fixed `delete_worktree` to run git commands from the parent repository instead of the worktree itself, resolving remove failures.
- **Local branch detection**: Fixed `ensure_local_tracking_branch` to correctly identify local vs remote branches and handle edge cases with branch names containing slashes.
- **Session snapshot recovery**: Fixed `build_process_context` to gracefully fall back to the original directory if the worktree path no longer exists.
- **Store error handling**: Improved error message extraction across `usePairStore` and `useUpdateStore` to handle non-Error objects consistently.

### Changed

- **Gitignore strategy**: Worktrees are now excluded via `.git/info/exclude` instead of `.gitignore` to avoid polluting the repository's tracked files.

## [1.3.0] - 2026-03-29

### Added

- **Reasoning effort controls**: Per-role reasoning effort picker (`ReasoningEffortPicker` component) integrated into model selection for both pair creation (`CreatePairModal`) and pair settings (`PairSettingsModal`). Supports low/medium/high for Claude and Codex o-series models, none/low/medium/high for Gemini 2.5/2.0-flash models.
- **Token usage tracking**: Live per-turn token usage (`TurnTokenUsage` type) extracted from provider JSON event streams for Claude, Codex, Gemini, and OpenCode. Output tokens, input tokens, provider source, and live/final status are tracked per agent turn.
- **Token chip display**: New `TokenChip` component showing live output token counts inline in the agent console during execution.
- **Update notification modal**: Dedicated `UpdateNotification` component replacing the inline updater controls with a standalone modal for update announcements.
- **Centralized update store**: New `useUpdateStore` (Zustand) managing update check, download, and install state, replacing the previous component-local state management.
- **Error boundary**: `ErrorBoundary` component wrapping the app to catch and gracefully display React render errors.
- **Sound feedback**: `playFinishChime()` utility that plays an audio chime when a pair reaches the `Finished` status.
- **Snapshot diff utility**: `shouldSaveSnapshot()` moved to dedicated `snapshotDiff.ts` module with unit tests, comparing status, turn, iteration, models, reasoning effort, and token usage changes.
- **Token usage utilities**: `tokenUsage.ts` module with `resolveCurrentTurnTokenUsage`, `syncTokenUsage`, and `turnCardToMessage` helpers, plus 275 lines of unit tests covering edge cases.
- **Compact ResourceMeter**: `ResourceMeter` component now supports `compact` and `hideLabels` props for use in space-constrained layouts.
- **usePrevious hook**: Generic `usePrevious<T>` utility for detecting value changes across renders.
- **Model catalog reasoning levels**: `AvailableModel` entries now include `reasoningEffortLevels` metadata so the frontend knows which models support reasoning effort configuration.
- **Provider reasoning effort passthrough**: Provider adapter passes `--reasoning-effort` flag to Claude and Codex CLI, `--thinking-budget` to Gemini CLI (mapped from effort levels), with full test coverage.

### Changed

- **Removed verification gate**: Deleted the entire `verification_gate.rs` backend module (668 lines), `VerificationGatePanel` component (265 lines), `verificationGate.ts` frontend library (473 lines), `ReleaseNotesModal`, and associated tests. The verification gate workflow has been replaced by simpler mentor review logic.
- **Simplified pair status machine**: Removed `Awaiting Human Review` status. The flow is now `Idle → Mentoring → Executing → Reviewing → (loop or Finished)`, with no separate human review gate.
- **Simplified session recovery**: `SessionRecoveryModal` no longer gates resume behind `canResume` status checks; sessions can always resume with a new task.
- **Streamlined dashboard cards**: Reduced pair cards from `min-h-[220px]` to `min-h-[140px]` with tighter spacing (9–10px text, 1.5px gaps). Active pair count shown inline with a pulsing badge in the heading.
- **Improved updater architecture**: `UpdateControls` rewritten from 154 lines of component-local state to a thin 34-line wrapper delegating to `useUpdateStore`, with event-driven check/install flow via Tauri events.
- **Enhanced process spawning**: `ProcessSpawner` now extracts token usage from provider-specific JSON event formats (Claude `result`/`content_block_delta` events, Codex `usage` objects, Gemini `usageMetadata`, OpenCode generic usage). Token usage is pushed to `MessageBroker` via new `update_token_usage`/`reset_token_usage` methods.
- **Session snapshot schema**: Snapshots now persist `mentor_reasoning_effort`, `executor_reasoning_effort`, per-turn `token_usage`, and run-level `total_output_tokens`. The `verification` field has been removed from all snapshot types.
- **Pair state persistence**: `Pair` objects now track `mentorReasoningEffort`, `executorReasoningEffort`, `mentorTokenUsage`, and `executorTokenUsage` instead of `verification` state.
- **Agent state tracking**: `AgentState` now carries an optional `tokenUsage` field. `Message` records include optional per-message `tokenUsage`.
- **Message broker**: Removed all verification-related methods (`set_verification_report`, verification verdict parsing, verification review/retry prompts). Added `update_token_usage` and `reset_token_usage` methods. Agent activity labels changed from "Awaiting verification verdict" to "Executor standing by" / "Checking the work".

### Fixed

- Fixed CI `test:rust` failures caused by uncommitted struct field additions (`mentor_reasoning_effort`, `executor_reasoning_effort`) that were referenced by `pair_manager.rs` but missing from `CreatePairInput`, `ProcessContext`, and `UpdatePairModelsInput`.
- Fixed reasoning effort not being passed through to provider CLI commands during agent turns.
- Fixed Gemini reasoning effort mapping: `none` maps to `--thinking-budget 0`, `low` to 1024, `medium` to 8192, `high` to 32768.

## [1.2.3] - 2026-03-28

### Added

- Added role-specific recent model tracking (separate for Mentor and Executor).
- Added verbose flag to Claude provider for enhanced debugging output.
- Added card variant to ModelPicker with role headers and subtitles.
- Added drop-up support for ModelPicker in constrained layouts.

### Changed

- Refactored ModelPicker to use native dropdown instead of modal for improved UX.
- Enhanced onboarding wizard with streamlined model selection cards.
- Updated visual design with refined color variables for light/dark themes.
- Improved model selection UI with better visual hierarchy and role differentiation.
- Migrated legacy recent models storage to role-specific keys.

### Fixed

- Fixed recent models list not being role-specific.
- Fixed ModelPicker layout issues in modal contexts.

## [1.2.2] - 2026-03-28

### Added

- Added resume functionality for paused pairs with intelligent state restoration that distinguishes between planning and review phases.
- Added DashboardEmptyState component with clear onboarding and visual explanation of Mentor/Executor roles.
- Added ErrorDetailPanel with actionable retry/discard options and expandable error details.
- Added IterationProgress indicator with visual warnings when approaching iteration limits.
- Added MessageFilterBar to filter console messages by role (All/Mentor/Executor) with message counts.
- Added ScrollToBottomButton that auto-appears when new console messages arrive.
- Added handoff guard to prevent race conditions when pairs finish.
- Added comprehensive unit tests for resume scenarios and handoff guards.

### Changed

- Improved resource meters to hide progress bars when usage is below 0.5%.
- Enhanced dashboard cards to line-clamp long specs to 3 lines.
- Refactored monitor spawning logic for better reusability.
- Improved accessibility with aria-labels and titles on interactive elements.

### Fixed

- Fixed mentor finish signal not being prioritized over verification turns.
- Fixed handoff events being processed after pair already finished.
- Fixed iteration count being incorrectly incremented on resume.
- Fixed resource meter showing empty bars at 0% usage.

## [1.2.1] - 2026-03-27

### Added

- Added an automated verification gate that runs workspace-specific checks and routes mentor verdicts through a strict JSON review loop.
- Added verification status chips and a dedicated gate panel so the dashboard, recovery modal, and task history can surface review progress at a glance.

### Changed

- Preserved verification state across snapshots, recoverable sessions, and archived run history.
- Refined onboarding with a compact layout, automatic pair-name suggestions from the selected workspace, and role-specific model defaults.
- Expanded the mentor and executor handoff prompts so verification retries keep iterating autonomously without dropping context.

### Fixed

- Tightened provider-specific output handling so Claude final results and stderr logs are treated separately from streaming noise.
- Kept legacy snapshots and recoverable session records readable after the verification state schema change.

## [1.2.0] - 2026-03-27

### Changed

- Expanded provider detection and model cataloging across OpenCode, Codex, Claude Code, and Gemini CLI.
- Reworked onboarding and model selection to validate actual ready models instead of only checking for an OpenCode config file.
- Refreshed provider-facing copy and model guidance throughout the app to match the new multi-provider flow.

### Fixed

- Corrected OpenCode config path resolution on Windows so the app reads and opens the right file.
- Improved fallback CLI discovery and added coverage for provider readiness, model preference resolution, and override handling.

## [1.1.22] - 2026-03-26

### Fixed

- Reduced metal sheen overlay opacity to improve contrast and readability
- Adjusted gradient color stops for a more refined metallic finish

## [1.1.21] - 2026-03-26

### Fixed

- Fixed model and subscription detection on Apple Silicon Macs where CLI tools (`claude`, `opencode`, `codex`) were not found when the app was launched from the Dock or Finder
- Added fallback binary detection that checks known install paths directly when the `which` command fails
- Fixed PATH setup to always include common binary directories even when login shell PATH capture is blocked by corporate security software (e.g. CyberArk EPM)
- Fixed OpenCode zen-backed models (`opencode/*` provider) being filtered out from the model list even when opencode is installed and authenticated

## [1.1.20] - 2026-03-26

### Changed

- Improved release workflow with early changelog validation to prevent build failures

## [1.1.19] - 2026-03-26

### Fixed

- Fixed React ref access errors in UpdateControls component by moving ref data to state

## [1.1.18] - 2026-03-26

### Added

- Added an in-app release notes modal so updater patch notes are readable without leaving the main window

### Changed

- Reworked the updater controls so the install action and release-notes affordance sit together in a compact action row

### Fixed

- Fixed the release notes modal so long changelogs scroll inside the dialog instead of being clipped
- Preserved GitHub-flavored Markdown rendering in release notes, including lists and tables

## [1.1.17] - 2026-03-25

### Fixed

- Fixed the Linux updater artifact mode so release manifests can find the `.AppImage.tar.gz.sig` file

## [1.1.16] - 2026-03-25

### Fixed

- Restored the updater private key password secret so the signed release pipeline can publish again

## [1.1.15] - 2026-03-25

### Fixed

- Rotated the updater keypair again to match the newly generated GitHub secret
- Restored the release pipeline after the updater signing validation exposed a malformed secret
- Updated the embedded updater public key to the current trust root

## [1.1.14] - 2026-03-25

### Fixed

- Added updater signing key validation to the release workflow so missing or mismatched secrets fail fast
- Clarified the updater signing secret requirements in the release docs and checklist
- Bumped the release version after restoring the signing secret flow

## [1.1.13] - 2026-03-25

### Fixed

- Forced the updater signing key prep step to use Bash on every release runner so Windows no longer parses POSIX shell syntax as PowerShell
- Rotated the updater signing keypair and updated the embedded updater public key so future signed releases use the new trust root

## [1.1.12] - 2026-03-25

### Changed

- Redesigned the earliest Powering Up boot splash with a colder steel gradient and stronger mirror-like sweep
- Made destructive session actions more legible in dark theme

### Fixed

- Documented the boundary between the pre-React boot splash and the post-hydration skeleton
- Kept file mention popovers anchored to the caret and outside modal stacking contexts

## [1.1.11] - 2026-03-25

### Fixed

- Fixed Windows release builds so the rustup wrapper preserves the PATH separator on each platform
- Split Tauri build entrypoints by platform and updated CI and release workflows to call the explicit macOS, Windows, and Linux commands

## [1.1.10] - 2026-03-25

### Fixed

- Installed Linux desktop build dependencies in the release workflow before Tauri builds
- Forced the cross-platform Tauri build step to use Bash so Windows runners can execute the release script correctly

## [1.1.9] - 2026-03-25

### Fixed

- Installed Linux desktop build dependencies in CI before Rust tests and Tauri builds
- Added `libglib2.0-dev` so Ubuntu runners can resolve the `glib-2.0` pkg-config metadata required by Tauri

## [1.1.8] - 2026-03-25

### Changed

- Added an explicit `build:mac:release` command for release-style macOS ZIP bundles
- Kept `build:mac` focused on the local DMG experience for easier manual installs
- Split the docs so GitHub Releases and local macOS builds describe their own bundle formats

## [1.1.4] - 2026-03-25

### Changed

- Added a concrete release checklist for the GitHub Actions publish flow
- Updated package metadata and release hygiene for public-source distribution
- Wired the default test command to run both JavaScript and Rust unit tests

### Fixed

- Added real unit coverage for renderer helpers and Rust core modules
- Improved process output collapsing so repeated final snapshots are deduplicated

## [1.0.1] - 2025-03-23

### Changed

- Improved README with clearer value proposition
- Added "Why Two Agents?" section explaining dual-model cross-validation benefits
- Updated tagline to emphasize automated pair programming with coffee break messaging

## [1.0.0] - 2025-03-22

### Added

- Initial public release
- Dual-agent architecture with Mentor and Executor roles
- Real-time CPU/memory monitoring per agent
- Git change tracking for all session modifications
- Full automation mode with workspace-scoped permissions
- Human oversight with approval/rejection workflow
- Cross-platform support (macOS, Windows, Linux)
- Code signing and notarization for macOS builds
- Dark/light theme support
- Model picker with automatic provider detection
- Onboarding wizard for first-time users
- File mention support for context injection

### Security

- Session-specific permissions (no global opencode config modification)
- Workspace-scoped file system access
- Secure handling of API keys via opencode configuration

[2.2.0]: https://github.com/timwuhaotian/the-pair/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/timwuhaotian/the-pair/compare/v2.0.3...v2.1.0
[2.0.3]: https://github.com/timwuhaotian/the-pair/compare/v2.0.2...v2.0.3
[2.0.2]: https://github.com/timwuhaotian/the-pair/compare/v2.0.1...v2.0.2
[2.0.1]: https://github.com/timwuhaotian/the-pair/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/timwuhaotian/the-pair/compare/v1.4.5...v2.0.0
[1.4.5]: https://github.com/timwuhaotian/the-pair/compare/v1.4.4...v1.4.5
[1.4.4]: https://github.com/timwuhaotian/the-pair/compare/v1.4.3...v1.4.4
[1.4.3]: https://github.com/timwuhaotian/the-pair/compare/v1.4.2...v1.4.3
[1.4.2]: https://github.com/timwuhaotian/the-pair/compare/v1.4.1...v1.4.2
[1.4.1]: https://github.com/timwuhaotian/the-pair/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/timwuhaotian/the-pair/compare/v1.3.14...v1.4.0
[1.3.14]: https://github.com/timwuhaotian/the-pair/compare/v1.3.13...v1.3.14
[1.3.13]: https://github.com/timwuhaotian/the-pair/compare/v1.3.12...v1.3.13
[1.3.12]: https://github.com/timwuhaotian/the-pair/compare/v1.3.10...v1.3.12
[1.3.10]: https://github.com/timwuhaotian/the-pair/compare/v1.3.9...v1.3.10
[1.3.9]: https://github.com/timwuhaotian/the-pair/compare/v1.3.8...v1.3.9
[1.3.8]: https://github.com/timwuhaotian/the-pair/compare/v1.3.7...v1.3.8
[1.3.7]: https://github.com/timwuhaotian/the-pair/compare/v1.3.6...v1.3.7
[1.3.0]: https://github.com/timwuhaotian/the-pair/compare/v1.2.3...v1.3.0
[1.2.3]: https://github.com/timwuhaotian/the-pair/compare/v1.2.2...v1.2.3
[1.2.2]: https://github.com/timwuhaotian/the-pair/compare/v1.2.1...v1.2.2
[1.2.1]: https://github.com/timwuhaotian/the-pair/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/timwuhaotian/the-pair/compare/v1.1.22...v1.2.0
[1.1.17]: https://github.com/timwuhaotian/the-pair/compare/v1.1.16...v1.1.17
[1.1.10]: https://github.com/timwuhaotian/the-pair/compare/v1.1.9...v1.1.10
[1.1.15]: https://github.com/timwuhaotian/the-pair/compare/v1.1.14...v1.1.15
[1.1.14]: https://github.com/timwuhaotian/the-pair/compare/v1.1.13...v1.1.14
[1.1.12]: https://github.com/timwuhaotian/the-pair/compare/v1.1.11...v1.1.12
[1.1.11]: https://github.com/timwuhaotian/the-pair/compare/v1.1.10...v1.1.11
[1.1.13]: https://github.com/timwuhaotian/the-pair/compare/v1.1.12...v1.1.13
[1.1.9]: https://github.com/timwuhaotian/the-pair/compare/v1.1.8...v1.1.9
[1.1.8]: https://github.com/timwuhaotian/the-pair/compare/v1.1.7...v1.1.8
[1.1.7]: https://github.com/timwuhaotian/the-pair/compare/v1.1.6...v1.1.7
[1.1.4]: https://github.com/timwuhaotian/the-pair/compare/v1.0.1...v1.1.4
[1.0.1]: https://github.com/timwuhaotian/the-pair/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/timwuhaotian/the-pair/releases/tag/v1.0.0
