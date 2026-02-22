import { fetchDump, nodeProp, nodeDescription } from "./dump.js";
import { run } from "./command.js";
import type { Source } from "./types.js";

/** Returns all available audio input devices (sources). */
export async function listSources(): Promise<Source[]> {
  const { nodes, defaultSourceName } = await fetchDump();

  return nodes
    .filter((n) => nodeProp(n, "media.class") === "Audio/Source")
    .map((n) => ({
      id: n.id,
      name: nodeProp(n, "node.name") ?? `source-${n.id}`,
      description: nodeDescription(n),
      isDefault: nodeProp(n, "node.name") === defaultSourceName,
    }));
}

/** Returns the current system-default source, or null if none is set. */
export async function getDefaultSource(): Promise<Source | null> {
  const sources = await listSources();
  return sources.find((s) => s.isDefault) ?? null;
}

/**
 * Sets the system-default audio input device.
 * Runs: `wpctl set-default <id>`
 */
export async function setDefaultSource(id: number): Promise<void> {
  await run(`wpctl set-default ${id}`);
}
