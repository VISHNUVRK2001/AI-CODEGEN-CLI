import readlineSync from "readline-sync";
import path from "path";
import { generateCode } from "./aiClient.js";
import { writeFiles } from "./fileWriter.js";

function printBanner() {
  console.log(`
┌──────────────────────────────────────────────┐
│  ⚡ CodeGen CLI - AI Terminal Assistant       │
│  Generate code & scaffold projects directly   │
└──────────────────────────────────────────────┘
  `);
}

function printHelp() {
  printBanner();
  console.log(`Usage:
  ai-codegen [options]

Options:
  -t, --task <string>     Task description or prompt to generate
  -c, --tests <string>    Optional test cases, constraints, or assertions
  -o, --out <path>        Output directory (default: current working directory)
  -h, --help              Display help information
  -v, --version           Display CLI version

Interactive Mode:
  Running "ai-codegen" without arguments starts interactive prompt mode.

Examples:
  ai-codegen --task "REST API with Express and JWT authentication"
  ai-codegen --task "React counter component" --tests "should increment and decrement"
`);
}

function parseArgs(args) {
  const parsed = {
    task: null,
    tests: "",
    out: process.cwd(),
    help: false,
    version: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "-h" || arg === "--help") {
      parsed.help = true;
    } else if (arg === "-v" || arg === "--version") {
      parsed.version = true;
    } else if (arg === "-t" || arg === "--task") {
      parsed.task = args[++i];
    } else if (arg === "-c" || arg === "--tests") {
      parsed.tests = args[++i];
    } else if (arg === "-o" || arg === "--out") {
      parsed.out = path.resolve(args[++i]);
    }
  }

  return parsed;
}

export async function run() {
  const args = process.argv.slice(2);
  const options = parseArgs(args);

  if (options.help) {
    printHelp();
    return;
  }

  if (options.version) {
    console.log("CodeGen CLI v1.0.0");
    return;
  }

  printBanner();

  let task = options.task;
  let tests = options.tests;
  const targetDir = options.out;

  console.log(`📁 Target Directory: ${targetDir}\n`);

  if (!task) {
    task = readlineSync.question("❓ Describe task / project to scaffold: ");
    if (!task || !task.trim()) {
      console.log("⚠️  Task description is required. Exiting.");
      return;
    }
    tests = readlineSync.question("🧪 Test cases / constraints (optional, press Enter to skip): ");
  }

  console.log("\n🚀 Generating codebase with Gemini AI...");

  try {
    const result = await generateCode(task, tests);
    if (result.summary) {
      console.log(`\n📋 Architecture Summary:\n   ${result.summary}\n`);
    }

    console.log("💾 Writing files to disk...");
    const stats = await writeFiles(targetDir, result.files);

    console.log(`\n✅ Successfully generated ${stats.totalFiles} files (${(stats.totalBytes / 1024).toFixed(2)} KB):\n`);
    stats.writtenFiles.forEach((f) => {
      console.log(`   + ${f.path} (${f.sizeBytes} bytes)`);
    });
    console.log("\n✨ Done! Ready for development.\n");
  } catch (err) {
    console.error(`\n❌ Error: ${err.message}\n`);
    process.exitCode = 1;
  }
}

run();
