import { fetchDump, nodeProp, nodeDescription } from "./dump.js";
import { run } from "./command.js";
import type { Sink } from "./types.js";

/** Returns all available audio output devices (sinks). */
export async function listSinks(): Promise<Sink[]> {
  const { nodes, defaultSinkName } = await fetchDump();

  return nodes
    .filter((n) => nodeProp(n, "media.class") === "Audio/Sink")
    .map((n) => ({
      id: n.id,
      name: nodeProp(n, "node.name") ?? `sink-${n.id}`,
      description: nodeDescription(n),
      isDefault: nodeProp(n, "node.name") === defaultSinkName,
    }));
}

/** Returns the current system-default sink, or null if none is set. */
export async function getDefaultSink(): Promise<Sink | null> {
  const sinks = await listSinks();
  return sinks.find((s) => s.isDefault) ?? null;
}

/**
 * Sets the system-default audio output device.
 * Runs: `wpctl set-default <id>`
 */
export async function setDefaultSink(id: number): Promise<void> {
  await run(`wpctl set-default ${id}`);
}
