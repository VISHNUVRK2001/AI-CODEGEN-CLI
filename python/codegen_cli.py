#!/usr/bin/env python3
"""
CodeGen CLI - Python Terminal Assistant
AI-powered terminal assistant generating clean production code, scaffolding project directories,
and executing dev workflows from natural language prompts.
"""

import os
import sys
import json
import re
import argparse
from pathlib import Path

# Safe environment loading without hard dependency
def load_env_file(env_path: Path):
    if not env_path.is_file():
        return
    try:
        from dotenv import load_dotenv
        load_dotenv(env_path)
    except ImportError:
        # Fallback basic parser for .env
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    k = k.strip()
                    v = v.strip().strip("'\"")
                    if k and k not in os.environ:
                        os.environ[k] = v

load_env_file(Path(".env"))
load_env_file(Path(__file__).resolve().parent.parent / ".env")

SYSTEM_PROMPT = """
You are an expert production-grade software engineer and scaffolding system.

Your mission:
Given a user's task description and optional test cases, generate complete, clean, production-ready code with complete folder structures.

Rules:
1. Generate COMPLETE, working code with zero omissions, truncated snippets, or "TODO: implement here" placeholders.
2. Ensure all imports, exports, configuration files, and dependencies needed to run the project are included.
3. Adhere strictly to any provided test cases or architectural constraints.
4. Return ONLY valid, RFC 8259-compliant JSON matching the schema below.
5. Do NOT include markdown code fences (no ```json or ```), no conversational greetings, and no prose explanations.

JSON SCHEMA:
{
  "summary": "Brief 1-2 sentence description of what was scaffolded",
  "files": [
    {
      "path": "relative/path/to/file.ext",
      "content": "Full source code here"
    }
  ]
}
"""


def extract_clean_json(raw: str) -> str:
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned)

    start_brace = cleaned.find("{")
    end_brace = cleaned.rfind("}")
    if start_brace != -1 and end_brace != -1 and end_brace > start_brace:
        cleaned = cleaned[start_brace : end_brace + 1]

    return cleaned


def generate_code(task: str, tests: str = "") -> dict:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "your_gemini_api_key_here":
        raise ValueError(
            "GEMINI_API_KEY environment variable is not set. Please add it to your .env file or environment."
        )

    try:
        import google.generativeai as genai
    except ImportError:
        raise ImportError(
            "google-generativeai is not installed. Run: pip install -r python/requirements.txt"
        )

    genai.configure(api_key=api_key)
    model_name = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
    model = genai.GenerativeModel(model_name)

    prompt = f"""
{SYSTEM_PROMPT}

TASK:
{task}

TEST CASES / CONSTRAINTS:
{tests or "None provided. Implement standard best practices, unit tests, and production structure."}
"""

    response = model.generate_content(
        prompt,
        generation_config={"temperature": 0.2, "response_mime_type": "application/json"}
    )

    cleaned = extract_clean_json(response.text)
    data = json.loads(cleaned)
    if "files" not in data or not isinstance(data["files"], list):
        raise ValueError("AI response did not return a valid 'files' array.")
    return data


def write_files(base_dir: Path, files: list) -> tuple[list, int]:
    base_dir = base_dir.resolve()
    written = []
    total_bytes = 0

    for item in files:
        rel_path = item.get("path")
        content = item.get("content", "")
        if not rel_path:
            continue

        target_path = (base_dir / rel_path).resolve()

        # Prevent directory traversal attacks
        if not str(target_path).startswith(str(base_dir)):
            raise PermissionError(f"Security violation: path traversal detected in '{rel_path}'")

        target_path.parent.mkdir(parents=True, exist_ok=True)
        content_bytes = content.encode("utf-8")
        target_path.write_bytes(content_bytes)

        size = len(content_bytes)
        total_bytes += size
        written.append((target_path.relative_to(base_dir), size))

    return written, total_bytes


def main():
    parser = argparse.ArgumentParser(
        prog="ai-codegen",
        description="CodeGen CLI - AI-Powered Project Scaffolder & Code Generator (Python Edition)",
    )
    parser.add_argument("-t", "--task", type=str, help="Task description or prompt")
    parser.add_argument("-c", "--tests", type=str, default="", help="Test cases or constraints")
    parser.add_argument("-o", "--out", type=str, default=".", help="Output directory path (default: current dir)")

    args = parser.parse_args()

    print("\n┌──────────────────────────────────────────────┐")
    print("│  ⚡ CodeGen CLI - AI Terminal Assistant       │")
    print("│  Generate code & scaffold projects directly   │")
    print("└──────────────────────────────────────────────┘\n")

    target_dir = Path(args.out).resolve()
    print(f"📁 Target Directory: {target_dir}\n")

    task = args.task
    tests = args.tests

    if not task:
        task = input("❓ Describe task / project to scaffold: ").strip()
        if not task:
            print("⚠️  Task description is required. Exiting.")
            sys.exit(1)
        tests = input("🧪 Test cases / constraints (optional, press Enter to skip): ").strip()

    print("\n🚀 Generating codebase with Gemini AI...")
    try:
        result = generate_code(task, tests)
        if result.get("summary"):
            print(f"\n📋 Architecture Summary:\n   {result['summary']}\n")

        print("💾 Writing files to disk...")
        written, total_bytes = write_files(target_dir, result["files"])

        print(f"\n✅ Successfully generated {len(written)} files ({total_bytes / 1024:.2f} KB):\n")
        for p, s in written:
            print(f"   + {p} ({s} bytes)")
        print("\n✨ Done! Ready for development.\n")

    except Exception as exc:
        print(f"\n❌ Error: {exc}\n", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
