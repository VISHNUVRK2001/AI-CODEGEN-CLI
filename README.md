# ⚡ CodeGen CLI (`CG`)

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)](https://python.org/)
[![Google AI Studio](https://img.shields.io/badge/Google%20AI%20Studio-Gemini%20API-4285F4?logo=google&logoColor=white)](https://aistudio.google.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Status: Archived](https://img.shields.io/badge/Status-Archived%20%2F%20Production%20Grade-blueviolet)](#)

> **AI-powered terminal assistant generating clean production code, scaffolding project directories, and executing dev workflows from natural language prompts.**

---

## 📌 Project Overview

| Attribute | Details |
| :--- | :--- |
| **Project Code** | `CG` (CodeGen CLI) |
| **Role** | Tooling Creator & Engineer |
| **Timeline** | Oct 2025 – Nov 2025 |
| **Category** | Developer Tools & Productivity |
| **Repository** | [GitHub: VISHNUVRK2001/AI-CODEGEN-CLI](https://github.com/VISHNUVRK2001/AI-CODEGEN-CLI.git) |
| **Status** | Production-Grade Codebase // Archived Repo |

---

## 🛑 The Challenge / Problem

Modern software development is frequently bottlenecked by non-differentiating overhead:
1. **Repetitive Boilerplate Generation**: Setting up standard configurations, routing hierarchies, schemas, and test suites consumes valuable engineering cycles.
2. **Project Bootstrapping Friction**: Initiating multi-file project structures across distinct technology stacks requires constant manual file creation and schema wiring.
3. **Terminal Context-Switching**: Switching back and forth between terminal shells, browser-based AI chats, and code editors breaks developer flow and introduces copy-paste errors.

---

## 💡 The Architecture & Solution

**CodeGen CLI** eliminates terminal context-switching by embedding generative intelligence directly into the command-line workflow. By coupling **Google AI Studio's Gemini models** with a zero-leakage recursive file-writing engine, the CLI transforms plain natural-language prompts and test specifications into fully scaffolded, multi-file production codebases.

### System Flowchart

```mermaid
flowchart TD
    User([Developer / Terminal Shell]) -->|1. Prompt + Test Cases| CLI[CodeGen CLI Runner]
    CLI -->|2. Structured System Prompt| Engine[Gemini Generative AI Engine]
    Engine -->|3. Strict RFC 8259 JSON| Parser[Extraction & Sanitization Parser]
    Parser -->|4. Validated AST/File Payloads| Writer[Safe Directory & File Writer]
    Writer -->|Path Traversal Guard| FS[Local Filesystem / Disk]
    FS -->|5. Multi-file Codebase Scaffolding| Success([Ready-to-Run Project])
```

### Architectural Highlights
- **Deterministic File Scaffolding**: Enforces an RFC 8259-compliant JSON contract with zero conversational prose, producing clean directory structures and ready-to-run files.
- **Resilient JSON Sanitizer**: Strips Markdown code blocks (```` ```json ````) and normalizes outputs to guarantee 100% parsing reliability across model versions.
- **Path Traversal Security**: Validates all relative file paths against the resolved base directory to prevent arbitrary directory write vulnerabilities.
- **Bilingual Implementation**: Includes native runtimes for both **Node.js (ESM CLI)** and **Python 3**.

---

## 📁 Repository Structure

```
ai-codegen-cli/
├── bin/
│   └── index.js              # Node.js CLI executable wrapper
├── src/
│   ├── aiClient.js           # Google Generative AI integration & JSON extraction
│   ├── fileWriter.js         # Secure multi-file writing & directory creation
│   ├── promptTemplate.js     # Strict developer prompt contract
│   └── runner.js             # Interactive & flag-based CLI lifecycle
├── python/
│   ├── codegen_cli.py        # Python edition with standalone argument engine
│   └── requirements.txt      # Python dependencies (google-generativeai, python-dotenv)
├── .env.example              # Environment configuration template
├── package.json              # Node.js dependencies & bin linking
└── README.md                 # Project documentation & portfolio case study
```

---

## 🚀 Quickstart & Installation

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **Python**: v3.10+ *(Optional, for Python CLI)*
- **Gemini API Key**: Obtain a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

### 1. Clone & Setup
```bash
git clone https://github.com/VISHNUVRK2001/AI-CODEGEN-CLI.git
cd AI-CODEGEN-CLI
```

### 2. Configure API Key
Create a `.env` file in the root directory:
```bash
cp .env.example .env
```
Edit `.env` and insert your Gemini API Key:
```env
GEMINI_API_KEY=AIzaSy...your_actual_key_here
GEMINI_MODEL=gemini-1.5-flash
```

---

## 💻 Usage

### Option A: Node.js CLI

Install dependencies and link globally:
```bash
npm install
npm link
```

#### 1. Interactive Prompt Mode:
```bash
ai-codegen
```
```text
┌──────────────────────────────────────────────┐
│  ⚡ CodeGen CLI - AI Terminal Assistant       │
│  Generate code & scaffold projects directly   │
└──────────────────────────────────────────────┘

📁 Target Directory: /Users/dev/projects/my-api

❓ Describe task / project to scaffold: REST API with Express, authentication, and SQLite
🧪 Test cases / constraints (optional): Must include /health and /login endpoints

🚀 Generating codebase with Gemini AI...
💾 Writing files to disk...

✅ Successfully generated 4 files (3.84 KB):
   + package.json (420 bytes)
   + src/index.js (1280 bytes)
   + src/routes/auth.js (1540 bytes)
   + src/db.js (600 bytes)

✨ Done! Ready for development.
```

#### 2. Non-Interactive / Scriptable CLI Flags:
```bash
ai-codegen --task "Express JWT microservice" --tests "should verify bearer token" --out ./output-dir
```

#### CLI Flags:
| Option | Shorthand | Description | Default |
| :--- | :--- | :--- | :--- |
| `--task <string>` | `-t` | Natural language description of the application to build | *Interactive* |
| `--tests <string>` | `-c` | Test cases, assertions, or architectural constraints | *None* |
| `--out <path>` | `-o` | Output directory destination for generated files | Current Working Directory |
| `--help` | `-h` | Display CLI help and flag usage | |
| `--version` | `-v` | Display version number | |

---

### Option B: Python Edition

If you prefer running via Python:
```bash
pip install -r python/requirements.txt
python python/codegen_cli.py --help
```

Run scaffold generation:
```bash
python python/codegen_cli.py -t "Python FastAPI CRUD application with Pydantic models" -o ./fastapi-app
```

---

## 🔒 Security & Safe Execution Guardrails

- **Zero Path Traversal**: Prevents malicious or malformed relative paths (`../../etc/passwd`) by enforcing `path.resolve` containment within the target directory.
- **Environment Isolation**: Sensitive credentials in `.env` are strictly excluded via `.gitignore` to prevent secret leakage.
- **Deterministic Schema**: Eliminates hallucinated conversational preambles by restricting model generation to strict JSON schemas with `responseMimeType: "application/json"`.

---

## 🛠 Tech Stack

- **Runtimes & CLI**: Node.js (ESM), Python 3
- **AI & Model Orchestration**: Google Generative AI SDK, Google AI Studio, Gemini 1.5 Flash
- **Terminal UX & File System**: `readline-sync`, `fs-extra`, `argparse`
- **Package Management**: npm, pip

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
