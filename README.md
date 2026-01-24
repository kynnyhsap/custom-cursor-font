# custom-cursor-font

A CLI tool to override the UI font in [Cursor](https://cursor.sh) editor on macOS.

By default, Cursor uses the system font for its UI. This tool patches Cursor's workbench HTML to inject a custom font of your choice.

## Installation

Requires [Bun](https://bun.sh).

```bash
# Clone and install
git clone https://github.com/kynnyhsap/custom-cursor-font.git
cd custom-cursor-font
bun install

# Option 1: Run directly
bun run cli/index.ts apply "Zed Mono"

# Option 2: Install globally
bun run install-cli
custom-cursor-font apply "Zed Mono"
```

## Usage

### Apply a font

```bash
# Apply a specific font
custom-cursor-font apply "JetBrains Mono"

# Apply default font (Zed Mono)
custom-cursor-font apply

# Interactive mode - select from a list
custom-cursor-font apply -i
```

### Restore original font

```bash
custom-cursor-font restore
```

This restores Cursor to its original state using the backup created before the first patch.

## Available fonts (interactive mode)

- Zed Mono
- JetBrains Mono
- SF Mono
- Fira Code
- Source Code Pro
- IBM Plex Mono
- Cascadia Code
- Monaco

You can use any font installed on your system by passing it directly to `apply`.

## How it works

1. Locates Cursor's workbench HTML file at `/Applications/Cursor.app/Contents/Resources/app/out/vs/code/electron-sandbox/workbench/workbench.html`
2. Creates a backup at `~/.cursor-workbench-backup.html` (only on first run)
3. Injects a `<style>` block that overrides the UI font family
4. Restart Cursor to see changes

## Notes

- **macOS only** - paths are hardcoded for macOS
- **Restart required** - changes apply after restarting Cursor
- **Updates may reset** - Cursor updates may overwrite the patch, just run the tool again
- Backup is preserved across multiple font changes
