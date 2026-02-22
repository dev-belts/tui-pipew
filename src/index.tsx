import React from "react";
import { render } from "ink";
import { App } from "./App.js";
import { ErrorScreen } from "./components/ErrorScreen.js";
import { loadConfig } from "./config.js";
import { listOutputDevices, listInputDevices, listAppStreams } from "./pipewire/stubs.js";

const showApps = process.argv.includes("--apps");

try {
  const [config, outputDevices, inputDevices, streams] = await Promise.all([
    loadConfig(),
    listOutputDevices(),
    listInputDevices(),
    listAppStreams(),
  ]);

  render(
    <App
      showApps={showApps}
      initialHiddenIds={config.hiddenDeviceIds}
      initialOutputDevices={outputDevices}
      initialInputDevices={inputDevices}
      initialStreams={streams}
    />
  );
} catch (err) {
  const msg = err instanceof Error ? err.message : String(err);
  render(<ErrorScreen message={msg} />);
}
