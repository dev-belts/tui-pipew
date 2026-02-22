/**
 * PipeWire TypeScript Library
 *
 * A thin, typed wrapper around the PipeWire/WirePlumber CLI tools.
 * Independent of any UI layer — usable from scripts, TUIs, or servers.
 *
 * @example
 * ```ts
 * import { PipeWire } from "./pipewire/index.js";
 *
 * const sinks = await PipeWire.sinks.list();
 * const def   = await PipeWire.sinks.getDefault();
 * await PipeWire.sinks.setDefault(sinks[0].id);
 *
 * const streams = await PipeWire.streams.list();
 * await PipeWire.streams.moveTo(streams[0].id, sinks[1].id);
 *
 * const vol = await PipeWire.volume.get(sinks[0].id);
 * await PipeWire.volume.set(sinks[0].id, 0.8);
 * await PipeWire.volume.toggle(sinks[0].id);
 * ```
 */

import { listSinks, getDefaultSink, setDefaultSink } from "./sinks.js";
import { listSources, getDefaultSource, setDefaultSource } from "./sources.js";
import { listStreams, moveStreamToSink } from "./streams.js";
import { getVolume, setVolume, setVolumeByPid, mute, unmute, toggleMute } from "./volume.js";

export const PipeWire = {
  /** Audio output devices (sinks). */
  sinks: {
    /** Lists all available sinks. */
    list: listSinks,
    /** Returns the current system-default sink, or null. */
    getDefault: getDefaultSink,
    /** Sets the system-default sink. Runs `wpctl set-default <id>`. */
    setDefault: setDefaultSink,
  },

  /** Audio input devices (sources / microphones). */
  sources: {
    /** Lists all available sources. */
    list: listSources,
    /** Returns the current system-default source, or null. */
    getDefault: getDefaultSource,
    /** Sets the system-default source. Runs `wpctl set-default <id>`. */
    setDefault: setDefaultSource,
  },

  /** Active audio playback streams from applications. */
  streams: {
    /** Lists all active playback streams (`Stream/Output/Audio`). */
    list: listStreams,
    /**
     * Routes a stream to a specific sink.
     * Runs `pw-metadata <streamId> target.node <sinkId>`.
     */
    moveTo: moveStreamToSink,
  },

  /** Volume and mute control for any node. */
  volume: {
    /**
     * Gets the volume and mute state of a node.
     * Accepts node ID, `"@DEFAULT_SINK@"`, or `"@DEFAULT_SOURCE@"`.
     */
    get: getVolume,
    /**
     * Sets the volume of a node.
     * @param level - float (0.0–1.5), `"50%"`, `"10%+"`, or `"5%-"`.
     * @param limit - optional ceiling, e.g. `1.0`.
     */
    set: setVolume,
    /** Sets volume for all nodes belonging to a PID. */
    setByPid: setVolumeByPid,
    /** Mutes a node. */
    mute,
    /** Unmutes a node. */
    unmute,
    /** Toggles the mute state of a node. */
    toggle: toggleMute,
  },
} as const;

// ─── Public type exports ──────────────────────────────────────────────────────

export type { Sink, Source, Stream, StreamState, VolumeInfo, VolumeLevel } from "./types.js";
export { PipeWireError, CommandError, ParseError } from "./types.js";
