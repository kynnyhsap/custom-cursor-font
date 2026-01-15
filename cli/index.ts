#!/usr/bin/env bun

import { program } from "commander";
import { select } from "@inquirer/prompts";
import { homedir } from "os";
import { join } from "path";

const WORKBENCH =
  "/Applications/Cursor.app/Contents/Resources/app/out/vs/code/electron-sandbox/workbench/workbench.html";
const BACKUP = join(homedir(), ".cursor-workbench-backup.html");

const FONTS = [
  "Zed Mono",
  "JetBrains Mono",
  "SF Mono",
  "Fira Code",
  "Source Code Pro",
  "IBM Plex Mono",
  "Cascadia Code",
  "Monaco",
];

async function applyFont(font: string) {
  const file = Bun.file(WORKBENCH);

  if (!(await file.exists())) {
    console.error(`Error: Cursor not found at ${WORKBENCH}`);
    process.exit(1);
  }

  let content = await file.text();

  // Create backup before modifying
  const backupFile = Bun.file(BACKUP);
  if (
    !(await backupFile.exists()) ||
    !content.includes("Custom UI Font Override")
  ) {
    await Bun.write(BACKUP, content);
    console.log(`Backup saved to: ${BACKUP}`);
  }

  const STYLE_BLOCK = `<!-- Custom UI Font Override -->
		<style>
			:root {
				--custom-ui-font: "${font}";
			}
			.monaco-workbench.mac {
				font-family: var(--custom-ui-font), -apple-system, BlinkMacSystemFont, sans-serif !important;
				--monaco-monospace-font: var(--custom-ui-font), "SF Mono", Monaco, Menlo, Courier, monospace !important;
			}
		</style>
	</head>`;

  if (content.includes("Custom UI Font Override")) {
    console.log(`Already patched. Updating font to: ${font}`);
    content = content.replace(
      /--custom-ui-font: "[^"]*"/,
      `--custom-ui-font: "${font}"`,
    );
  } else {
    console.log(`Patching Cursor with font: ${font}`);
    content = content.replace("</head>", STYLE_BLOCK);
  }

  await Bun.write(WORKBENCH, content);
  console.log("Done! Restart Cursor to apply changes.");
}

async function restore() {
  const file = Bun.file(WORKBENCH);
  const backupFile = Bun.file(BACKUP);

  if (!(await file.exists())) {
    console.error(`Error: Cursor not found at ${WORKBENCH}`);
    process.exit(1);
  }

  if (!(await backupFile.exists())) {
    console.error(`Error: No backup found at ${BACKUP}`);
    process.exit(1);
  }

  const backup = await backupFile.text();
  await Bun.write(WORKBENCH, backup);
  console.log("Restored from backup. Restart Cursor to apply changes.");
}

async function interactive() {
  const font = await select({
    message: "Select a font for Cursor UI:",
    choices: FONTS.map((f) => ({ name: f, value: f })),
  });

  await applyFont(font);
}

program
  .name("custom-cursor-font")
  .description("Override Cursor IDE UI font")
  .version("1.0.0");

program
  .command("apply [font]")
  .description("Apply a font to Cursor UI")
  .option("-i, --interactive", "Select font interactively")
  .action(
    async (font: string | undefined, options: { interactive?: boolean }) => {
      if (options.interactive) {
        await interactive();
      } else {
        await applyFont(font || "Zed Mono");
      }
    },
  );

program
  .command("restore")
  .description("Restore original Cursor UI font")
  .action(restore);

// Default command (no subcommand)
program
  .option("-i, --interactive", "Select font interactively")
  .action(async (options: { interactive?: boolean }) => {
    if (options.interactive) {
      await interactive();
    }
  });

program.parse();
