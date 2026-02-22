import { exec } from "node:child_process";
import { promisify } from "node:util";
import { CommandError } from "./types.js";

const execAsync = promisify(exec);

/**
 * Runs a shell command and returns its trimmed stdout.
 * Throws `CommandError` on non-zero exit code.
 */
export async function run(command: string): Promise<string> {
  try {
    const { stdout } = await execAsync(command);
    return stdout.trim();
  } catch (err: unknown) {
    const e = err as { stderr?: string; message?: string };
    throw new CommandError(command, e.stderr ?? e.message ?? "unknown error", err);
  }
}
