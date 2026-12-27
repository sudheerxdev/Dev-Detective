#!/usr/bin/env node
import { pathToFileURL } from "node:url";
import { parseProfileInput, runAnalysisPipeline } from "./api/_lib/github.js";
import { buildMarkdownReport } from "./src/report/markdown.js";

export function parseCliArgs(argv) {
  const args = argv.slice(2);
  let target = "";
  let format = "markdown";
  let token = process.env.GITHUB_TOKEN || "";
  let help = false;

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "-h" || arg === "--help") {
      help = true;
    } else if (arg === "--format" || arg === "-f") {
      format = (args[i + 1] || "").toLowerCase();
      i += 1;
    } else if (arg === "--token" || arg === "-t") {
      token = args[i + 1] || "";
      i += 1;
    } else if (!arg.startsWith("-") && !target) {
      target = arg;
    }
  }

  return { target, format, token, help };
}

function printUsage() {
  console.log(`DevDetective CLI - GitHub Portfolio Analyzer

Usage:
  node cli.js <username|profile-url> [options]

Options:
  -f, --format <markdown|json>   Output format (default: markdown)
  -t, --token <github-token>     GitHub token (defaults to GITHUB_TOKEN env)
  -h, --help                     Show this help message
`);
}

async function main() {
  const { target, format, token, help } = parseCliArgs(process.argv);

  if (help || !target) {
    printUsage();
    process.exit(help ? 0 : 1);
  }

  if (format !== "markdown" && format !== "json") {
    console.error(`Unsupported format "${format}". Use "markdown" or "json".`);
    process.exit(1);
  }

  const parsed = parseProfileInput(target);
  if (!parsed.ok) {
    console.error(parsed.error);
    process.exit(1);
  }

  const analysis = await runAnalysisPipeline(parsed.username, token);

  if (format === "json") {
    console.log(JSON.stringify(analysis, null, 2));
    return;
  }

  console.log(buildMarkdownReport(analysis));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error?.message || "Failed to analyze GitHub profile.");
    process.exit(1);
  });
}
