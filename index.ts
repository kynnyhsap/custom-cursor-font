#!/usr/bin/env bun

// Cursor UI Font Override Script
// Re-run this after Cursor updates to restore your custom UI font

import { homedir } from "os";
import { join } from "path";

const WORKBENCH =
  "/Applications/Cursor.app/Contents/Resources/app/out/vs/code/electron-sandbox/workbench/workbench.html";
const BACKUP = join(homedir(), ".cursor-workbench-backup.html");

const args = Bun.argv.slice(2);
const isHelp = args.includes("-h") || args.includes("--help");
const isRestore = args.includes("--restore");
const FONT = args.find((arg) => !arg.startsWith("--") && arg !== "-h") || "Zed Mono";

if (isHelp) {
  console.log(`Usage: custom-cursor-font [font] [options]

Options:
  -h, --help     Show this help message
  --restore      Restore original file from backup

Examples:
  custom-cursor-font                # Apply Zed Mono (default)
  custom-cursor-font "SF Pro"       # Use different font
  custom-cursor-font --restore      # Restore original file`);
  process.exit(0);
}

const file = Bun.file(WORKBENCH);
const backupFile = Bun.file(BACKUP);

if (!(await file.exists())) {
  console.error(`Error: Cursor not found at ${WORKBENCH}`);
  process.exit(1);
}

// Restore from backup
if (isRestore) {
  if (!(await backupFile.exists())) {
    console.error(`Error: No backup found at ${BACKUP}`);
    process.exit(1);
  }
  const backup = await backupFile.text();
  await Bun.write(WORKBENCH, backup);
  console.log("Restored from backup. Restart Cursor to apply changes.");
  process.exit(0);
}

let content = await file.text();

// Create backup before modifying
if (!(await backupFile.exists()) || !content.includes("Custom UI Font Override")) {
  await Bun.write(BACKUP, content);
  console.log(`Backup saved to: ${BACKUP}`);
}

const STYLE_BLOCK = `<!-- Custom UI Font Override -->
		<style>
			:root {
				--custom-ui-font: "${FONT}";
			}
			.monaco-workbench.mac {
				font-family: var(--custom-ui-font), -apple-system, BlinkMacSystemFont, sans-serif !important;
				--monaco-monospace-font: var(--custom-ui-font), "SF Mono", Monaco, Menlo, Courier, monospace !important;
			}
		</style>
	</head>`;

if (content.includes("Custom UI Font Override")) {
  console.log(`Already patched. Updating font to: ${FONT}`);
  content = content.replace(
    /--custom-ui-font: "[^"]*"/,
    `--custom-ui-font: "${FONT}"`
  );
} else {
  console.log(`Patching Cursor with font: ${FONT}`);
  content = content.replace("</head>", STYLE_BLOCK);
}

await Bun.write(WORKBENCH, content);

console.log("Done! Restart Cursor to apply changes.");
