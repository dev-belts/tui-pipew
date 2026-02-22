import { fetchDump, nodeProp, nodeDescription, type RawNode, type RawLink } from "./dump.js";
import { run } from "./command.js";
import type { Stream, StreamState } from "./types.js";

/** Returns all active audio playback streams from applications. */
export async function listStreams(): Promise<Stream[]> {
  const { nodes, links } = await fetchDump();

  const sinkNodes = nodes.filter((n) => nodeProp(n, "media.class") === "Audio/Sink");
  const sinkById = new Map(sinkNodes.map((s) => [s.id, s]));

  return nodes
    .filter((n) => nodeProp(n, "media.class") === "Stream/Output/Audio")
    .map((n) => {
      const sink = resolveConnectedSink(n.id, sinkById, links);
      return {
        id: n.id,
        appName: nodeProp(n, "application.name") ?? nodeProp(n, "node.name") ?? `Stream ${n.id}`,
        nodeName: nodeProp(n, "node.name") ?? "",
        state: parseStreamState(n.info?.state),
        sinkId: sink?.id ?? null,
        sinkName: sink ? nodeDescription(sink) : null,
      };
    });
}

/**
 * Routes an application stream to a specific sink.
 * Runs: `pw-metadata <streamId> target.node <sinkId>`
 *
 * WirePlumber honours `target.node` in metadata for real-time relinking,
 * provided the stream does not have `node.dont-move = true`.
 */
export async function moveStreamToSink(streamId: number, sinkId: number): Promise<void> {
  await run(`pw-metadata ${streamId} target.node ${sinkId}`);
}

// ─── Internals ────────────────────────────────────────────────────────────────

/**
 * Finds the sink a stream is currently connected to by examining active links.
 * A stream may have multiple links (one per audio channel); we take the first
 * active link that points to a known sink node.
 */
function resolveConnectedSink(
  streamId: number,
  sinkById: Map<number, RawNode>,
  links: RawLink[],
): RawNode | null {
  for (const link of links) {
    const info = link.info;
    if (
      info?.["output-node-id"] === streamId &&
      info.state !== "error" &&
      info["input-node-id"] !== undefined &&
      sinkById.has(info["input-node-id"])
    ) {
      return sinkById.get(info["input-node-id"]) ?? null;
    }
  }
  return null;
}

function parseStreamState(raw: string | undefined): StreamState {
  switch (raw) {
    case "running":    return "running";
    case "idle":       return "idle";
    case "suspended":  return "suspended";
    case "error":      return "error";
    default:           return "unknown";
  }
}
