/**
 * TUI integration adapter.
 *
 * Bridges the TUI's AudioDevice/AppStream types (which use string IDs and
 * icon-enriched data) to the real PipeWire library.
 */

import { PipeWire } from "./index.js";
import type { AudioDevice, AppStream } from "../types.js";

// ─── Icon helpers ─────────────────────────────────────────────────────────────

function iconForSink(description: string): string {
  const d = description.toLowerCase();
  if (d.includes("headphone") || d.includes("headset") || d.includes("earphone")) return "🎧";
  if (d.includes("hdmi") || d.includes("displayport"))                             return "📺";
  if (d.includes("bluetooth") || d.includes("a2dp"))                               return "🔵";
  if (d.includes("usb"))                                                            return "🔌";
  if (d.includes("virtual") || d.includes("null") || d.includes("monitor"))        return "🖥️";
  return "🔊";
}

function iconForSource(description: string): string {
  const d = description.toLowerCase();
  if (d.includes("headphone") || d.includes("headset") || d.includes("earphone")) return "🎧";
  if (d.includes("yeti") || d.includes("condenser") || d.includes("cardioid"))    return "🎙️";
  if (d.includes("webcam") || d.includes("camera"))                               return "📷";
  if (d.includes("bluetooth") || d.includes("a2dp"))                              return "🔵";
  if (d.includes("usb"))                                                           return "🔌";
  if (d.includes("virtual") || d.includes("null") || d.includes("monitor"))       return "🖥️";
  return "🎤";
}

function iconForStream(appName: string): string {
  const a = appName.toLowerCase();
  if (a.includes("firefox") || a.includes("chrome") || a.includes("chromium") || a.includes("browser")) return "🌐";
  if (a.includes("spotify") || a.includes("tidal") || a.includes("music"))        return "🎵";
  if (a.includes("vlc") || a.includes("mpv") || a.includes("video") || a.includes("media")) return "🎬";
  if (a.includes("discord") || a.includes("teams") || a.includes("slack") || a.includes("zoom")) return "💬";
  if (a.includes("obs"))                                                           return "📹";
  if (a.includes("game") || a.includes("steam") || a.includes("wine") || a.includes("proton")) return "🎮";
  return "🎵";
}

// ─── Node ID conversion ───────────────────────────────────────────────────────

function toNodeId(id: string): number | null {
  const n = parseInt(id, 10);
  return isNaN(n) ? null : n;
}

// ─── Fetch + map functions ────────────────────────────────────────────────────

export async function listOutputDevices(): Promise<AudioDevice[]> {
  const sinks = await PipeWire.sinks.list();
  return sinks.map((s) => ({
    id: String(s.id),
    name: s.description,
    icon: iconForSink(s.description),
    description: s.name,
    isDefault: s.isDefault,
  }));
}

export async function listInputDevices(): Promise<AudioDevice[]> {
  const sources = await PipeWire.sources.list();
  return sources.map((s) => ({
    id: String(s.id),
    name: s.description,
    icon: iconForSource(s.description),
    description: s.name,
    isDefault: s.isDefault,
  }));
}

export async function listAppStreams(): Promise<AppStream[]> {
  const streams = await PipeWire.streams.list();
  return streams.map((s) => ({
    id: String(s.id),
    name: s.appName,
    icon: iconForStream(s.appName),
    outputDeviceId: s.sinkId !== null ? String(s.sinkId) : "",
  }));
}

// ─── Action functions ─────────────────────────────────────────────────────────

export async function setDefaultSink(device: AudioDevice): Promise<void> {
  const id = toNodeId(device.id);
  if (id !== null) await PipeWire.sinks.setDefault(id);
}

export async function setDefaultSource(device: AudioDevice): Promise<void> {
  const id = toNodeId(device.id);
  if (id !== null) await PipeWire.sources.setDefault(id);
}

export async function moveStream(stream: AppStream, device: AudioDevice): Promise<void> {
  const streamId = toNodeId(stream.id);
  const sinkId   = toNodeId(device.id);
  if (streamId !== null && sinkId !== null) {
    await PipeWire.streams.moveTo(streamId, sinkId);
  }
}
