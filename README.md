
🔍 BugBounty Detective
=====================

AI-powered code review tool that hunts bugs, explains issues in plain English, and suggests actionable fixes across 20+ programming languages.

---

🏆 Hackathon Submission
-----------------------

BugBounty Detective was built for developers who want instant, actionable code review without waiting for a teammate or reading through cryptic linter output.

Paste any code snippet, select a programming language, and the AI detective investigates potential bugs, security vulnerabilities, logic errors, and bad programming practices, explaining how to fix each issue.

Built during the Glitch the Forkship 5-Hour Hackathon.

---

🎥 Live Demo
------------

🌐 Live Application: [BugBounty Detective](https://bug-bounty-detective-ai.netlify.app/)

💻 GitHub Repository: [View Source Code](https://github.com/zinslash/BugBounty--Detective-hackathon-A-comprehensive-Site-to-Detect-Code-bugs)

---

✨ Features
-----------

🕵️ 1. AI-Powered Code Analysis

- Sends code to a Groq-hosted large language model.
- Uses multi-model fallback for improved reliability.
- Returns structured JSON reports of detected issues.
- Validates the response structure before displaying findings.
- Provides explanations and actionable debugging suggestions.

🌐 2. Multi-Language Support

The platform supports 20+ programming languages, including:

| Language | Language | Language |
|----------|----------|----------|
| JavaScript | TypeScript | Python |
| Java | C | C++ |
| C# | Go | Rust |
| PHP | Ruby | Swift |
| Kotlin | SQL | Bash |
| R | Dart | Scala |
| HTML | CSS | Extensible |

🎯 3. Severity-Based Findings

Every detected issue is classified into one of three severity levels:

| Severity | Color | Meaning |
|----------|-------|---------|
| 🔴 Critical | Red | Security flaws, crashes and data loss risks |
| 🟡 Warning | Amber | Logic errors, bad practices and edge cases |
| 🔵 Info | Blue | Style issues, performance hints and suggestions |

📂 4. Issue Categories Detected

- 🐛 Bug: Null dereferences, off-by-one errors and type mismatches.
- 🔒 Security: SQL injection, XSS, hardcoded credentials and unvalidated input.
- ⚡ Performance: Memory leaks, inefficient loops and unnecessary computation.
- 🧠 Logic: Missing error handling, unreachable code and infinite loops.
- 🎨 Style: Unused variables and language-specific bad practices.

💬 5. Detective Explanation Interface

Each finding opens as an interactive conversation card containing:

- 🕵️ Detective Found: A plain-English explanation of the detected issue and its potential consequences.
- 💡 Suggested Fix: Corrected code or a step-by-step debugging recommendation.

🔄 6. Side-by-Side Diff View

The Diff View allows users to compare their original code against the suggested patched version.

- Original and patched code displayed side by side.
- Highlighted modified lines.
- Severity-based color coding.
- Unified diff generation.
- Copy individual patches.
- Copy the complete patched code.

Unified diff output is intended for use with tools such as git apply and patch -p1.

📋 7. One-Click Patch Copy

Every finding containing a code-level patch includes a Copy button that allows users to copy the suggested correction directly to their clipboard.

🎛️ 8. Finding Management

- Filter findings by Critical, Warning or Info.
- Mark findings as resolved.
- Dismiss unwanted findings.
- Remove line highlights when findings are resolved.
- Track remaining issues through live counters.

🖥️ 9. Animated Terminal Widget

An animated terminal in the hero section simulates the scanning process.

Dynamic scanning messages keep users informed while AI-powered code analysis is in progress.

🛡️ 10. Privacy Warning

The application displays a privacy notice informing users that submitted code is sent to an external AI API for analysis.

---

🏗️ Architecture and Technical Decisions
---------------------------------------

📁 Project Structure

```text
bugbounty-detective/
├── index.html
├── vite.config.js
├── package.json
├── .gitignore
├── .oxlintrc.json
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.css
    ├── index.css
    ├── components/
    │   ├── DiffView.jsx
    │   ├── FindingCard.jsx
    │   ├── FindingsPanel.jsx
    │   ├── Header.jsx
    │   ├── LanguageSelector.jsx
    │   └── CodeEditor.jsx
    └── utils/
        ├── reviewEngine.js
        └── patch.js
```

📑 Core File Responsibilities

| File | Responsibility |
|------|----------------|
| index.html | Single-page application entry point |
| vite.config.js | Vite and React configuration |
| package.json | Project dependencies and scripts |
| main.jsx | React application initialization |
| App.jsx | Core application interface and state management |
| App.css | Application styling |
| index.css | Global styling |
| DiffView.jsx | Side-by-side code comparison |
| FindingCard.jsx | Individual finding display |
| FindingsPanel.jsx | Findings list container |
| Header.jsx | Application header |
| LanguageSelector.jsx | Programming language selection |
| CodeEditor.jsx | Textarea-based code editor |
| reviewEngine.js | Groq API integration and model fallback |
| patch.js | Patch generation, unified diffs and clipboard operations |

---

🔄 System Workflow
------------------

```text
User Input
    |
    v
Programming Language Selection
    |
    v
React Code Editor
    |
    v
Review Engine
    |
    v
Groq AI API
    |
    v
Structured JSON Response
    |
    v
Response Validation
    |
    v
Severity-Based Findings
    |
    +--> Error Explanations
    |
    +--> Suggested Fixes
    |
    +--> Side-by-Side Diff View
    |
    +--> Patch Generation
    |
    +--> Resolve / Dismiss Issues
```

---

⚙️ Technical Design Decisions
-----------------------------

⚡ Why Groq?

Groq's inference API provides fast completions on open-weight language models, making the code investigation experience responsive and interactive.

The configured multi-model fallback chain improves reliability by attempting alternative models when the primary model is unavailable.

📝 Why a Lightweight Code Editor?

The application uses a native HTML textarea instead of a large external editor library.

- Smaller application bundle.
- Minimal configuration.
- Custom line numbering.
- React-based line highlighting.
- Reduced external dependencies.

Lines containing detected issues are highlighted through React state and inline styling.

🧠 Structured Output Through Prompt Engineering

The AI is instructed to return a JSON array without unnecessary introductory text or Markdown formatting.

The reviewEngine.js module processes the response, removes unwanted formatting and validates the array structure before displaying findings.

AI-generated findings and fixes may still contain errors and should be reviewed before use.

🔧 Custom Unified Diff Generation

The patch.js module implements diff generation without relying on external libraries such as diff or jsdiff.

It performs:

- Mapping findings to source code line indices.
- Grouping nearby modifications.
- Generating diff hunks.
- Adding configurable context lines.
- Producing unified diff output.
- Supporting clipboard operations.

---

🚀 Getting Started
------------------

📌 Prerequisites

- Node.js 22.12 or later, using a version compatible with Vite 8.
- npm package manager.
- Git.
- A Groq API key.

Obtain a Groq API key from:

https://console.groq.com

📥 Step 1: Clone the Repository

```bash
git clone https://github.com/zinslash/BugBounty--Detective-hackathon-A-comprehensive-Site-to-Detect-Code-bugs.git

cd BugBounty--Detective-hackathon-A-comprehensive-Site-to-Detect-Code-bugs
```

📦 Step 2: Install Dependencies

```bash
npm install
```

🔑 Step 3: Configure Environment Variables

Create a .env file inside the project root directory.

```env
VITE_ANTHROPIC_API_KEY=your_groq_api_key_here
```

The environment variable is named VITE_ANTHROPIC_API_KEY for historical reasons. It contains a Groq API key, not an Anthropic API key.

Never commit your .env file to GitHub.

Variables prefixed with VITE_ are exposed to the browser bundle. This configuration is intended for local demonstration and is not suitable for protecting production API credentials.

▶️ Step 4: Start the Development Server

```bash
npm run dev
```

Open the following address in your browser:

http://localhost:5173

🛠️ Step 5: Build for Production

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

---

🧪 How to Use
-------------

1. Paste a code snippet into the editor on the left.
2. Select the appropriate programming language.
3. Click the Review Code button.
4. The AI detective analyzes the submitted code.
5. Browse the findings displayed on the right.
6. Expand individual findings to view detailed explanations.
7. Review the suggested fixes.
8. Copy individual patches using the Copy button.
9. Enable Diff View to compare original and patched code.
10. Mark issues as resolved or dismiss unnecessary findings.
11. Review the modified code before applying it to your project.

A sample Python snippet containing intentional bugs is provided by default for immediate testing.

---

🔧 Configuration
----------------

🤖 Changing AI Models

Navigate to:

```text
src/utils/reviewEngine.js
```

Update the MODELS_TO_TRY array.

```js
const MODELS_TO_TRY = [
  "openai/gpt-oss-120b",
  "gemma2-9b-it",
  "llama-3.1-8b-instant",
];
```

The fallback mechanism attempts alternative models when a request to the primary model fails.

Model availability depends on Groq's supported model catalog. Replace unavailable models with supported identifiers when necessary.

🌐 Adding More Programming Languages

Navigate to:

```text
src/App.jsx
```

Add additional programming languages to the LANGUAGES array.

Examples:

```js
"elixir",
"haskell",
"zig"
```

The selected language is passed directly into the AI analysis prompt.

✅ Linting

The project uses oxlint, a Rust-based JavaScript and TypeScript linter.

Run:

```bash
npm run lint
```

Linting configuration is stored in:

```text
.oxlintrc.json
```

Learn more:

[Oxlint Documentation](https://oxc.rs/docs/guide/usage/linter.html)

---

🛠️ Technology Stack
--------------------

| Layer | Technology |
|-------|------------|
| ⚛️ Frontend Framework | React 19 |
| ⚡ Build Tool | Vite 8 |
| 💻 Programming Language | JavaScript |
| 🎨 Styling | Inline React styles and CSS |
| 🤖 AI Integration | Groq Chat Completions API |
| 🧠 AI Models | Configurable LLMs with fallback |
| ✅ Linting | oxlint |
| 🔄 Diff Engine | Custom JavaScript implementation |
| 🌐 Deployment | Netlify |
| 📂 Version Control | Git and GitHub |

---

🔐 Security and Privacy
-----------------------

> [!WARNING]
> ⚠️ Code is sent to Groq's API for analysis. Do not paste confidential or proprietary code.

🛡️ Security Considerations

- Never upload sensitive credentials, passwords or private source code.
- Never commit the .env file to GitHub.
- Vite environment variables prefixed with VITE_ are exposed to the browser bundle.
- Client-side API credentials can be extracted by users.
- Production deployments should route Groq requests through a secure server-side endpoint.
- API keys should be stored exclusively on the server.
- AI-generated patches should be reviewed and tested before application.

The application also identifies potentially hardcoded credentials, SQL injection vulnerabilities and other insecure coding patterns.

---

💡 Innovation and Project Impact
--------------------------------

BugBounty Detective transforms traditional code review into an interactive and educational debugging experience.

Unlike conventional tools that simply report errors, the platform focuses on helping developers understand why an issue occurs and how it can be addressed.

🌟 Key Differentiators

- Interactive detective-themed explanations.
- AI-powered analysis across multiple programming languages.
- Severity-based issue classification.
- Line-specific error highlighting.
- Custom patch and diff generation.
- Side-by-side original and corrected code comparison.
- Multi-model fallback architecture.
- Interactive finding resolution and dismissal.
- Lightweight frontend architecture.
- Transparent AI privacy disclosure.

👥 Target Users

- Beginner programmers.
- Computer science students.
- Software developers.
- Small development teams.
- Hackathon participants.
- Individuals learning secure coding practices.

---

⚠️ Project Limitations
----------------------

- AI-generated findings may contain false positives or miss existing bugs.
- Suggested patches are not automatically verified through code execution.
- Analysis depends on external API availability.
- Large codebases may exceed model context limitations.
- Client-side API integration requires additional security improvements for production use.

---

🗺️ Roadmap and Future Improvements
----------------------------------

- [ ] Syntax highlighting using CodeMirror or Monaco.
- [ ] Drag-and-drop source code file uploads.
- [ ] GitHub pull request integration.
- [ ] Export analysis reports as PDF or Markdown.
- [ ] Session history and previous code reviews.
- [ ] Shareable review links.
- [ ] Custom security rule sets.
- [ ] Organization-level ignore lists.
- [ ] Secure server-side API proxy.
- [ ] Automated patch validation and testing.

---

🤖 AI Assistance
----------------

This project uses the Groq API and large language models for intelligent code analysis, bug identification and suggested corrections.

AI assistance enables the application to provide contextual explanations rather than relying exclusively on predefined static analysis rules.

Developed during the Glitch the Forkship 5-Hour Hackathon.

---

🤝 Contributing
---------------

Contributions and improvements are welcome.

For major changes, please open an issue first to discuss the proposed modification.

Contribution Steps

1. Fork the repository.
2. Clone your fork.
3. Create a feature branch.

```bash
git checkout -b feature/your-idea
```

4. Implement your changes.
5. Run linting and build checks.

```bash
npm run lint
npm run build
```

6. Commit and push your changes.
7. Submit a pull request.

---

📄 License
----------

MIT - see the [LICENSE](LICENSE) file for details, if included in the repository.

---

👤 Author
---------

Developed for the Glitch the Forkship Hackathon.

GitHub: [zinslash](https://github.com/zinslash)

Built with ☕, creativity, and a lot of debugging.

---

> The best code review is the one that actually explains the problem.

🔍 BugBounty Detective — Hunt the bugs. Explain the fix.
