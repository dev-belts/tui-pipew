import { run } from "./command.js";
import { ParseError } from "./types.js";
import type { VolumeInfo, VolumeLevel } from "./types.js";

/**
 * Returns the current volume and mute state of any node.
 * Runs: `wpctl get-volume <nodeId>`
 *
 * Accepted node IDs: sink, source, stream, or the special aliases
 * `@DEFAULT_SINK@` and `@DEFAULT_SOURCE@`.
 */
export async function getVolume(nodeId: number | "@DEFAULT_SINK@" | "@DEFAULT_SOURCE@"): Promise<VolumeInfo> {
  const output = await run(`wpctl get-volume ${nodeId}`);
  return parseVolumeOutput(output);
}

/**
 * Sets the volume of a node.
 * Runs: `wpctl set-volume <nodeId> <level>`
 *
 * @param level - Absolute float (0.0–1.5), `"50%"`, `"10%+"`, or `"5%-"`.
 * @param limit - Optional upper bound (e.g. `1.0` to prevent over-amplification).
 */
export async function setVolume(
  nodeId: number,
  level: VolumeLevel,
  limit?: number,
): Promise<void> {
  const limitFlag = limit !== undefined ? ` --limit ${limit}` : "";
  await run(`wpctl set-volume ${nodeId} ${level}${limitFlag}`);
}

/**
 * Sets the volume for all nodes belonging to a process.
 * Runs: `wpctl set-volume --pid <pid> <level>`
 */
export async function setVolumeByPid(pid: number, level: VolumeLevel): Promise<void> {
  await run(`wpctl set-volume --pid ${pid} ${level}`);
}

/**
 * Mutes a node.
 * Runs: `wpctl set-mute <nodeId> 1`
 */
export async function mute(nodeId: number): Promise<void> {
  await run(`wpctl set-mute ${nodeId} 1`);
}

/**
 * Unmutes a node.
 * Runs: `wpctl set-mute <nodeId> 0`
 */
export async function unmute(nodeId: number): Promise<void> {
  await run(`wpctl set-mute ${nodeId} 0`);
}

/**
 * Toggles the mute state of a node.
 * Runs: `wpctl set-mute <nodeId> toggle`
 */
export async function toggleMute(nodeId: number): Promise<void> {
  await run(`wpctl set-mute ${nodeId} toggle`);
}

// ─── Parser ───────────────────────────────────────────────────────────────────

/**
 * Parses the output of `wpctl get-volume`.
 *
 * Supported formats:
 *   `Volume: 0.80`
 *   `Volume: 0.80 [MUTED]`
 */
function parseVolumeOutput(output: string): VolumeInfo {
  const match = output.match(/Volume:\s*([\d.]+)/);
  if (!match) {
    throw new ParseError(`unexpected wpctl get-volume output: "${output}"`);
  }
  return {
    level: parseFloat(match[1]),
    isMuted: output.includes("[MUTED]"),
  };
}
