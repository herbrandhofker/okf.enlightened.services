# Reference Guides & Executable Assets

## Reference Concepts

* [OKF v0.3 Frontmatter & Syntax Cheat Sheet](frontmatter-cheatsheet.md) - Quick reference for every OKF v0.3 frontmatter key, RFC 3339 timestamp rule, actor format, and conventional Markdown heading.
* [Validator Codes & Consumer Conformance Reference](validator-and-consumer-rules.md) - Reference guide to `validate.py` findings (`E*`, `W*`, `I*`) and normative OKF v0.3 consumer behavior.
* [OKF vs. RAG, MCP & Semantic Layers Decision Guide](okf-vs-rag-architecture.md) - Architectural patterns for combining OKF bundles with vector search, Model Context Protocol (MCP) servers, OpenAPI, and dbt/Looker.

## Bundle Assets (Scripts, Executors & Attesters)

* [OKF v0.3 Bundle Validator](scripts/validate.py) - Validates an OKF v0.3 bundle for conformance errors, schema warnings, and freshness/verification info findings.
* [OKF v0.3 Frontmatter Scanner](scripts/scan.py) - Scans frontmatter across an OKF bundle and filters concepts by type, tag, status, trust tier, or staleness.
* [OKF Interactive Graph Visualizer](scripts/visualize_bundle.py) - Generates a single-file interactive HTML Knowledge Graph viewer (`viz.html`) for any OKF bundle.
* [Lab 5 Legacy Bundle Generator](scripts/setup_lab05_bundle.py) - Generates an intentionally flawed v0.2 knowledge bundle inside `.lab-workspace/legacy-bundle` for Lab 5 auditing practice.
* [Local SQLite Computation Executor](executors/run_sqlite.py) - Executes parameterized SQLite queries against an automatic sample database and emits a JSON execution receipt.
* [Deterministic SQLite SQL Attester](attesters/sqlite_sql_attester.py) - Deterministically verifies that the executed SQL matches the sanctioned OKF computation and that the displayed figure matches the receipt.
* [Interactive Course Studio (Lessons 0–7)](lessons/course-studio.html) - Interactive visual course player covering all eight OKF v0.3 modules (Les 0–7) with YAML inspectors, simulators, quizzes, readable/editable per-slide voice-over transcripts, and Pim/Nathalie audio playback.
* [Course Overview & Progress](lessons/course-overview.html) - Overview of all lessons and labs with local progress tracking, resume support, and direct links into the Course Studio.
* [Lessons Manifest & Voice Script](lessons/lessons-manifest.json) - Declarative slide content, Playwright choreography, and Dutch voice-over scripts for Lessons 0–7 and Labs 1–5.
* [Offline Neural Voice-Over Generator](scripts/generate_voiceovers.py) - Synthesizes Dutch neural WAV voice-overs locally using Piper TTS (`nl_NL-pim-medium`); use `--lesson <id> --force` to regenerate one unit after editing its script.
* [Playwright Voiced Course Presenter (Lessons 0–7 & Labs 1–5)](scripts/play_lesson.mjs) - Automated Playwright live-demo presenter supporting custom recorded voice (`--voice custom`) and offline neural voices (`pim`, `nathalie`).
* [Voice Recording Studio UI](lessons/voice-recorder.html) - Browser-based teleprompter, live slide preview, and microphone recording studio for recording custom voice-overs.
* [Voice Recording Studio Server](scripts/voice_studio.mjs) - Local studio launcher with automatic microphone permission, `ffmpeg` loudness normalization, and `--studio` to open the Course Studio with editable transcripts.
