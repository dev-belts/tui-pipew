// ─── Domain Types ─────────────────────────────────────────────────────────────

/** An audio output device (PipeWire sink). */
export interface Sink {
  readonly id: number;
  readonly name: string;
  readonly description: string;
  readonly isDefault: boolean;
}

/** An audio input device (PipeWire source). */
export interface Source {
  readonly id: number;
  readonly name: string;
  readonly description: string;
  readonly isDefault: boolean;
}

/** An active audio playback stream from an application. */
export interface Stream {
  readonly id: number;
  readonly appName: string;
  readonly nodeName: string;
  readonly state: StreamState;
  readonly sinkId: number | null;
  readonly sinkName: string | null;
}

export type StreamState = "running" | "idle" | "suspended" | "error" | "unknown";

/** Volume information for a node (sink, source, or stream). */
export interface VolumeInfo {
  /** Absolute volume level in the range 0.0 – 1.5 (1.0 = 100%). */
  readonly level: number;
  readonly isMuted: boolean;
}

/**
 * Volume level accepted by `volume.set()`.
 * - `number`   → absolute level (0.0 – 1.5)
 * - `"50%"`    → percentage
 * - `"10%+"`   → relative increase
 * - `"5%-"`    → relative decrease
 */
export type VolumeLevel = number | string;

// ─── Errors ───────────────────────────────────────────────────────────────────

/** Base error for all PipeWire library errors. */
export class PipeWireError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "PipeWireError";
  }
}

/** Thrown when a shell command (wpctl, pw-dump, pw-metadata) fails. */
export class CommandError extends PipeWireError {
  constructor(
    public readonly command: string,
    public readonly stderr: string,
    cause?: unknown,
  ) {
    super(
      `PipeWire command failed.\nCommand: ${command}\nReason: ${stderr.trim()}`,
      { cause },
    );
    this.name = "CommandError";
  }
}

/** Thrown when pw-dump returns unexpected JSON. */
export class ParseError extends PipeWireError {
  constructor(message: string, cause?: unknown) {
    super(`Failed to parse pw-dump output: ${message}`, { cause });
    this.name = "ParseError";
  }
}
