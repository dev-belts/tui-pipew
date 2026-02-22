import React, { useState } from "react";
import { Box, useApp, useInput } from "ink";

import { Header } from "./components/Header.js";
import { Footer } from "./components/Footer.js";
import { TabBar } from "./components/TabBar.js";
import { DeviceList } from "./components/DeviceList.js";
import { AppStreamList } from "./components/AppStreamList.js";
import { DevicePicker } from "./components/DevicePicker.js";

import { setDefaultSink, setDefaultSource, moveStream } from "./pipewire/stubs.js";
import { saveConfig, withHiddenDevice } from "./config.js";

import type { AudioDevice, AppStream, Tab, TabId, PickerState } from "./types.js";
import type { Config } from "./config.js";
import { TAB_COLORS } from "./types.js";

// ─── Footer hints ─────────────────────────────────────────────────────────────

const DEVICE_HINTS = ["Tab/←→: alternar aba", "↑↓: navegar", "Enter: padrão", "d: ocultar", "ESC: sair"] as const;
const APPS_HINTS   = ["Tab/←→: alternar aba", "↑↓: navegar", "Enter: redirecionar", "ESC: sair"] as const;
const PICKER_HINTS = ["↑↓: navegar", "Enter: selecionar", "ESC: cancelar"] as const;

// ─── Tabs ─────────────────────────────────────────────────────────────────────

const BASE_TABS: Tab[] = [
  { id: "output", label: "🔊 Saída" },
  { id: "input",  label: "🎤 Entrada" },
];

const APPS_TAB: Tab = { id: "apps", label: "📱 Apps" };

// ─── Component ────────────────────────────────────────────────────────────────

interface AppProps {
  showApps: boolean;
  initialHiddenIds: string[];
  initialOutputDevices: AudioDevice[];
  initialInputDevices: AudioDevice[];
  initialStreams: AppStream[];
}

export const App: React.FC<AppProps> = ({ showApps, initialHiddenIds, initialOutputDevices, initialInputDevices, initialStreams }) => {
  const { exit } = useApp();

  // ── Config state ─────────────────────────────────────────────────────────────
  const [config, setConfig] = useState<Config>({ hiddenDeviceIds: initialHiddenIds });

  // ── Device state ─────────────────────────────────────────────────────────────
  const [outputDevices, setOutputDevices] = useState<AudioDevice[]>(initialOutputDevices);
  const [inputDevices,  setInputDevices]  = useState<AudioDevice[]>(initialInputDevices);
  const [streams,       setStreams]        = useState<AppStream[]>(initialStreams);

  // Hidden devices are filtered out from the visible lists
  const visibleOutputDevices = outputDevices.filter((d) => !config.hiddenDeviceIds.includes(d.id));
  const visibleInputDevices  = inputDevices.filter((d)  => !config.hiddenDeviceIds.includes(d.id));

  // ── Navigation state ─────────────────────────────────────────────────────────
  const tabs: Tab[] = showApps ? [...BASE_TABS, APPS_TAB] : BASE_TABS;
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [listIndex,      setListIndex]      = useState(0);
  const [picker,         setPicker]         = useState<PickerState | null>(null);

  const activeTab   = tabs[activeTabIndex].id;
  const accentColor = TAB_COLORS[activeTab];

  const activeListLength =
    activeTab === "output" ? visibleOutputDevices.length :
    activeTab === "input"  ? visibleInputDevices.length  :
    streams.length;

  // ── Helpers ───────────────────────────────────────────────────────────────────

  function setDefault(devices: AudioDevice[], index: number): AudioDevice[] {
    return devices.map((d, i) => ({ ...d, isDefault: i === index }));
  }

  function hideCurrentDevice() {
    const device =
      activeTab === "output" ? visibleOutputDevices[listIndex] :
      activeTab === "input"  ? visibleInputDevices[listIndex]  :
      null;

    if (!device) return;

    const updated = withHiddenDevice(config, device.id);
    setConfig(updated);
    // Clamp cursor so it doesn't go out of bounds after the item disappears
    setListIndex((prev) => Math.min(prev, Math.max(0, activeListLength - 2)));
    // Persist asynchronously — fire and forget
    saveConfig(updated).catch(() => {});
  }

  // ── Keyboard handler ──────────────────────────────────────────────────────────

  useInput((input, key) => {
    // ── Picker mode ────────────────────────────────────────────────────────────
    if (picker !== null) {
      if (key.upArrow) {
        setPicker((p) => p && { ...p, selectedIndex: Math.max(0, p.selectedIndex - 1) });
        return;
      }
      if (key.downArrow) {
        setPicker((p) =>
          p && { ...p, selectedIndex: Math.min(visibleOutputDevices.length - 1, p.selectedIndex + 1) }
        );
        return;
      }
      if (key.return) {
        const device = visibleOutputDevices[picker.selectedIndex];
        const stream = streams[picker.streamIndex];
        setStreams((prev) =>
          prev.map((s, i) =>
            i === picker.streamIndex ? { ...s, outputDeviceId: device.id } : s
          )
        );
        moveStream(stream, device).catch(() => {});
        setPicker(null);
        return;
      }
      if (key.escape) {
        setPicker(null);
        return;
      }
      return;
    }

    // ── Main mode ──────────────────────────────────────────────────────────────
    if (key.tab || key.rightArrow) {
      setActiveTabIndex((prev) => (prev + 1) % tabs.length);
      setListIndex(0);
      return;
    }

    if (key.leftArrow) {
      setActiveTabIndex((prev) => (prev - 1 + tabs.length) % tabs.length);
      setListIndex(0);
      return;
    }

    if (key.upArrow) {
      setListIndex((prev) => Math.max(0, prev - 1));
      return;
    }

    if (key.downArrow) {
      setListIndex((prev) => Math.min(activeListLength - 1, prev + 1));
      return;
    }

    if (key.return) {
      if (activeTab === "output") {
        const updated = setDefault(outputDevices, outputDevices.indexOf(visibleOutputDevices[listIndex]));
        setOutputDevices(updated);
        setDefaultSink(updated.find((d) => d.isDefault)!).catch(() => {});
        return;
      }
      if (activeTab === "input") {
        const updated = setDefault(inputDevices, inputDevices.indexOf(visibleInputDevices[listIndex]));
        setInputDevices(updated);
        setDefaultSource(updated.find((d) => d.isDefault)!).catch(() => {});
        return;
      }
      if (activeTab === "apps") {
        const stream = streams[listIndex];
        const currentIdx = visibleOutputDevices.findIndex((d) => d.id === stream.outputDeviceId);
        setPicker({
          streamIndex: listIndex,
          selectedIndex: currentIdx >= 0 ? currentIdx : 0,
        });
        return;
      }
    }

    // ── d: hide device (only on Saída / Entrada tabs) ─────────────────────────
    if (input === "d" && (activeTab === "output" || activeTab === "input")) {
      hideCurrentDevice();
      return;
    }

    if (key.escape) {
      exit();
    }
  });

  // ── Render ────────────────────────────────────────────────────────────────────

  const footerHints =
    picker !== null           ? PICKER_HINTS :
    activeTab === "apps"      ? APPS_HINTS   :
    DEVICE_HINTS;

  return (
    <Box flexDirection="column">
      <Header />

      {picker !== null ? (
        <DevicePicker
          stream={streams[picker.streamIndex]}
          devices={visibleOutputDevices}
          selectedIndex={picker.selectedIndex}
        />
      ) : (
        <Box flexDirection="column" paddingLeft={1} paddingRight={1} marginTop={0}>
          <TabBar tabs={tabs} activeTabId={activeTab} />

          <Box
            flexDirection="column"
            borderStyle="round"
            borderColor={accentColor}
            paddingLeft={1}
            paddingRight={1}
            paddingTop={1}
            paddingBottom={1}
          >
            {activeTab === "output" && (
              <DeviceList
                devices={visibleOutputDevices}
                selectedIndex={listIndex}
                accentColor={accentColor}
              />
            )}

            {activeTab === "input" && (
              <DeviceList
                devices={visibleInputDevices}
                selectedIndex={listIndex}
                accentColor={accentColor}
              />
            )}

            {activeTab === "apps" && (
              <AppStreamList
                streams={streams}
                devices={visibleOutputDevices}
                selectedIndex={listIndex}
              />
            )}
          </Box>
        </Box>
      )}

      <Footer hints={footerHints} />
    </Box>
  );
};
