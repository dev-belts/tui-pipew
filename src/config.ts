import { readFile, writeFile, mkdir } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

// ─── Schema ───────────────────────────────────────────────────────────────────

export interface Config {
  /** Device IDs that should not appear in the TUI. */
  hiddenDeviceIds: string[];
}

// ─── Paths ────────────────────────────────────────────────────────────────────

const CONFIG_DIR  = join(homedir(), ".config", "dev-belts", "tui-pipew");
const CONFIG_FILE = join(CONFIG_DIR, "config.json");

// ─── IO ───────────────────────────────────────────────────────────────────────

/** Reads the config file. Returns an empty config if the file does not exist. */
export async function loadConfig(): Promise<Config> {
  try {
    const raw    = await readFile(CONFIG_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<Config>;
    return {
      hiddenDeviceIds: Array.isArray(parsed.hiddenDeviceIds) ? parsed.hiddenDeviceIds : [],
    };
  } catch {
    return { hiddenDeviceIds: [] };
  }
}

/** Persists the config to disk, creating the directory if needed. */
export async function saveConfig(config: Config): Promise<void> {
  await mkdir(CONFIG_DIR, { recursive: true });
  await writeFile(CONFIG_FILE, JSON.stringify(config, null, 2) + "\n", "utf-8");
}

// ─── Mutations ────────────────────────────────────────────────────────────────

/** Returns a new config with `id` added to the hidden list (idempotent). */
export function withHiddenDevice(config: Config, id: string): Config {
  if (config.hiddenDeviceIds.includes(id)) return config;
  return { ...config, hiddenDeviceIds: [...config.hiddenDeviceIds, id] };
}
