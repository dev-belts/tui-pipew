import { run } from "./command.js";
import { ParseError } from "./types.js";

// ─── Raw pw-dump interface types ──────────────────────────────────────────────
// pw-dump outputs a JSON array. Each entry has `id` and `type`.
// The structure for metadata varies slightly across PipeWire versions,
// so the parser handles both the `info.items` and `metadata` layouts.

interface RawBase {
  id: number;
  type: string;
  version?: number;
}

export interface RawNode extends RawBase {
  type: "PipeWire:Interface:Node";
  info?: {
    state?: string;
    props?: Record<string, unknown>;
  };
}

export interface RawLink extends RawBase {
  type: "PipeWire:Interface:Link";
  info?: {
    "output-node-id"?: number;
    "output-port-id"?: number;
    "input-node-id"?: number;
    "input-port-id"?: number;
    state?: string;
    error?: string | null;
  };
}

// Metadata entry — `value` can be an object, a number, or a serialised JSON string
interface RawMetadataEntry {
  id?: number | null;      // subject node ID (0 = global)
  subject?: number | null; // alternative field name in some versions
  key: string;
  type?: string;
  value: unknown;
}

// Metadata object — two layouts seen in the wild:
//   New: top-level `metadata` array + top-level `props`
//   Old: `info.items` array + `info.props`
interface RawMetadata extends RawBase {
  type: "PipeWire:Interface:Metadata";
  // New layout
  props?: Record<string, unknown>;
  metadata?: RawMetadataEntry[];
  // Old layout
  info?: {
    props?: Record<string, unknown>;
    items?: RawMetadataEntry[];
  };
}

// ─── Public result ────────────────────────────────────────────────────────────

export interface PwDump {
  readonly nodes: RawNode[];
  readonly links: RawLink[];
  /** node.name of the system-default sink, or null if unset. */
  readonly defaultSinkName: string | null;
  /** node.name of the system-default source, or null if unset. */
  readonly defaultSourceName: string | null;
}

// ─── Main fetch ───────────────────────────────────────────────────────────────

/** Executes `pw-dump` and returns a parsed, typed snapshot of the PipeWire graph. */
export async function fetchDump(): Promise<PwDump> {
  const raw = await run("pw-dump");

  let entries: RawBase[];
  try {
    entries = JSON.parse(raw) as RawBase[];
  } catch (err) {
    throw new ParseError("output is not valid JSON", err);
  }

  if (!Array.isArray(entries)) {
    throw new ParseError("expected a JSON array at the root");
  }

  const nodes = entries.filter((e): e is RawNode => e.type === "PipeWire:Interface:Node");
  const links = entries.filter((e): e is RawLink => e.type === "PipeWire:Interface:Link");

  const defaultsMetadata = entries.find(
    (e): e is RawMetadata =>
      e.type === "PipeWire:Interface:Metadata" &&
      resolveMetadataName(e as RawMetadata) === "default",
  ) as RawMetadata | undefined;

  const metaEntries = resolveMetadataEntries(defaultsMetadata);

  return {
    nodes,
    links,
    defaultSinkName: extractDefaultName(metaEntries, "default.audio.sink"),
    defaultSourceName: extractDefaultName(metaEntries, "default.audio.source"),
  };
}

// ─── Metadata helpers ─────────────────────────────────────────────────────────

/** Resolves the `metadata.name` regardless of which layout is used. */
function resolveMetadataName(meta: RawMetadata): string | undefined {
  const fromNew = meta.props?.["metadata.name"];
  const fromOld = meta.info?.props?.["metadata.name"];
  const name = fromNew ?? fromOld;
  return typeof name === "string" ? name : undefined;
}

/** Returns the metadata entries array, handling both layout variants. */
function resolveMetadataEntries(meta: RawMetadata | undefined): RawMetadataEntry[] {
  if (!meta) return [];
  return meta.metadata ?? meta.info?.items ?? [];
}

/** Finds a default name (sink or source) in the metadata entries. */
function extractDefaultName(entries: RawMetadataEntry[], key: string): string | null {
  const entry = entries.find((e) => e.key === key);
  if (!entry) return null;
  return extractName(entry.value);
}

/** Extracts a device name from a metadata value, which may be an object or JSON string. */
function extractName(value: unknown): string | null {
  if (typeof value === "object" && value !== null && "name" in value) {
    const name = (value as Record<string, unknown>)["name"];
    return typeof name === "string" ? name : null;
  }
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value) as { name?: string };
      return parsed.name ?? null;
    } catch {
      return null;
    }
  }
  return null;
}

// ─── Node property helpers ────────────────────────────────────────────────────

/** Returns a string property from a node, or undefined if missing/non-string. */
export function nodeProp(node: RawNode, key: string): string | undefined {
  const val = node.info?.props?.[key];
  return typeof val === "string" ? val : undefined;
}

/** Returns the `node.description`, falling back to `node.name`. */
export function nodeDescription(node: RawNode): string {
  return nodeProp(node, "node.description") ?? nodeProp(node, "node.name") ?? `node-${node.id}`;
}
