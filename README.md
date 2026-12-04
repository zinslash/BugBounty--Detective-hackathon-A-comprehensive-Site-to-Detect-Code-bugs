🔍 BugBounty Detective
AI-powered code review tool that hunts bugs, explains every issue in plain English, and suggests the exact fix — across 20+ programming languages.

🏆 Hackathon Submission
BugBounty Detective was built for developers who want instant, actionable code review without waiting for a teammate or reading through cryptic linter output. Paste any code snippet, pick a language, and the AI detective goes to work — finding bugs, security holes, logic errors, and bad practices, then walking you through how to fix each one.

🎥 Demo
https://bug-bounty-detective-ai.netlify.app/
Live App: (add your deployed URL here)

✨ Features
🕵️ AI-Powered Code Analysis
Sends your code to a Groq-hosted LLM (with multi-model fallback for reliability)
Returns a structured JSON report of every issue found
Zero hallucination risk on structure — the response format is strictly enforced
🌐 20+ Language Support
JavaScript, TypeScript, Python, Java, C, C++, C#, Go, Rust, PHP, Ruby, Swift, Kotlin, SQL, Bash, R, Dart, Scala, HTML, CSS — and more
🎯 Severity-Based Findings
Every issue is classified into one of three tiers:
Severity
Color
Meaning
🔴 Critical
Red
Security flaws, crashes, data loss risks
🟡 Warning
Amber
Logic errors, bad practices, edge cases
🔵 Info 
Blue
Style issues, performance hints, suggestions

📂 Issue Categories Detected
Bug — null dereferences, off-by-one errors, type mismatches
Security — SQL injection, XSS, hardcoded credentials, unvalidated input
Performance — memory leaks, inefficient loops, unnecessary computation
Logic — missing error handling, unreachable code, infinite loops
Style — unused variables, bad practices for the detected language
💬 "Detective" Explanation UI
Each finding opens as a conversation card with two panels:
🕵️ Detective found: a plain-English explanation of why the code is broken
💡 Suggested fix: the exact corrected code or a step-by-step resolution
⟺ Diff View
Toggle into Diff Mode to see a side-by-side comparison of your original code vs. the patched version — with changed lines highlighted and severity colour-coded. You can copy:
The unified diff (compatible with git apply and patch -p1)
The full patched file with all suggested fixes applied
📋 One-Click Patch Copy
Every finding with a code-level fix includes a Copy button that puts the corrected line straight onto your clipboard — ready to paste back into your editor.
🎛️ Finding Management
Filter by severity (Critical / Warning / Info) using toggle chips
Mark as Resolved to dim a card and remove its line highlight from the editor
Dismiss to clear a card you don't want to act on
Live counters show how many issues remain open
🖥️ Animated Terminal Widget
A live terminal animation in the hero section simulates the scan process — scanning messages cycle during review, keeping users informed without a boring spinner.

🏗️ Architecture & Technical Decisions
bugbounty-detective/
├── index.html                  # Single-page entry point
├── vite.config.js              # Vite + React plugin
├── package.json                # Dependencies (React 19, Vite 8)
└── src/
    ├── main.jsx                # React root mount
    ├── App.jsx                 # Core application shell + all state
    ├── App.css / index.css     # Minimal global styles (most styles are inline)
    ├── components/
    │   ├── DiffView.jsx        # Side-by-side diff renderer
    │   ├── FindingCard.jsx     # Individual finding display card
    │   ├── FindingsPanel.jsx   # Findings list container
    │   ├── Header.jsx          # App header
    │   ├── LanguageSelector.jsx  # Language dropdown
    │   └── CodeEditor.jsx      # Textarea-based code editor
    └── utils/
        ├── reviewEngine.js     # Groq API integration + multi-model fallback
        └── patch.js            # Patch building, unified diff generation, clipboard helper
Why Groq?
Groq's inference API offers extremely fast completions on open-weight models, making the "detective investigating" experience feel snappy and real-time rather than sluggish. The multi-model fallback chain (openai/gpt-oss-120b → gemma2-9b-it → llama-3.1-8b-instant) means the app keeps working even if one model is at capacity.

Why no syntax-highlighting library?
To keep the bundle lean and the build zero-config, the editor is a plain <textarea>. Line numbers are rendered in a parallel <div> column that scrolls in sync. Hot lines (lines with findings) are highlighted in red with a glow effect entirely through React state and inline styles — no external editor dependency needed.
Structured output via prompt engineering
The AI is instructed to return only a JSON array — no markdown fences, no preamble. The reviewEngine.js strips any stray fences and validates the array structure before trusting the response, so the UI never crashes on a malformed reply.
Unified diff generation (no library)
patch.js implements diff generation from scratch: it maps findings to line indices, groups nearby changes into hunks with configurable context lines, and emits RFC-unified-diff-compatible output — all without pulling in diff or jsdiff.

🚀 Getting Started
Prerequisites
Node.js v18 or later
A Groq API key — free tier available at console.groq.com
1. Clone the repo
git clone https://github.com/<your-username>/bugbounty-detective.git
cd bugbounty-detective
2. Install dependencies
npm install
3. Set up your environment
Create a .env file in the project root:
VITE_ANTHROPIC_API_KEY=your_groq_api_key_here
⚠️ The env variable is named VITE_ANTHROPIC_API_KEY for historical reasons — it holds a Groq key, not an Anthropic key. Vite exposes any variable prefixed with VITE_ to the browser bundle.
4. Run the dev server
npm run dev
Open http://localhost:5173 in your browser.
5. Build for production
npm run build
npm run preview   # preview the production build locally

🧪 How to Use
Paste any code snippet into the editor on the left — the sample Python snippet with intentional bugs loads by default so you can try it immediately.
Select the language from the dropdown (the AI uses this for language-specific rule checking).
Click "Review Code" — the terminal animates while the AI investigates.
Browse the findings panel on the right. Each card shows the issue title, severity badge, and the line number.
Click a card to expand the detective's explanation and suggested fix.
Copy the patch using the Copy button, or toggle Diff View in the toolbar to see all changes at once.
Resolve or dismiss issues as you work through them. The editor's line numbers turn red for lines with active findings and clear as you resolve them.

📸 Screenshots
(Add screenshots or a GIF here — the animated terminal widget and the diff view are great things to show)

🔧 Configuration
Changing AI Models
Edit src/utils/reviewEngine.js and update the MODELS_TO_TRY array. Any Groq-hosted model identifier works:
const MODELS_TO_TRY = [
  "openai/gpt-oss-120b",   // tried first
  "gemma2-9b-it",          // fallback 1
  "llama-3.1-8b-instant",  // fallback 2
];
Adding More Languages
Add any string to the LANGUAGES array in src/App.jsx. The language name is passed directly to the AI prompt, so natural-language names ("elixir", "haskell", "zig") work without any other changes.
Linting
The project uses oxlint — a Rust-based linter that is significantly faster than ESLint. Run it with:
npm run lint
Configuration lives in .oxlintrc.json.


🛠️ Tech Stack
Layer
Technology
UI Framework
React 19
Build Tool
Vite 8
Styling
Inline React styles (zero CSS-in-JS library)
AI Backend
Groq Chat Completions API
Linting
oxlint
Diff Engine
Custom implementation in patch.js


🔐 Security Notes
Your API key lives in .env and is exposed client-side via the Vite bundle (standard for hackathon / demo projects). Do not commit .env — it is listed in .gitignore.
For a production deployment, proxy the Groq calls through a server-side endpoint so the key is never in the browser.
The app itself detects hardcoded credentials in your code as a security finding — it practices what it preaches.

🗺️ Roadmap / Future Ideas
[ ] Syntax highlighting via CodeMirror or Monaco
[ ] File upload support (drag-and-drop .js, .py, etc.)
[ ] GitHub PR integration — review a pull request URL directly
[ ] Export full report as PDF or Markdown
[ ] Session history — save and revisit past reviews
[ ] Shareable review links
[ ] Custom rule sets / org-level ignore lists

🤝 Contributing
Pull requests are welcome! For major changes please open an issue first to discuss what you'd like to change.
# Fork → clone → branch
git checkout -b feature/your-idea

# Make changes, then
npm run lint
npm run build

# Submit a PR

📄 License
MIT — see LICENSE for details.

👤 Author
Built with ☕ and a lot of console.log debugging for the hackathon.
"The best code review is the one that actually explains the problem."

