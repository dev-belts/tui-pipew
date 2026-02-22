export interface AudioDevice {
  id: string;
  name: string;
  icon: string;
  description: string;
  isDefault: boolean;
}

export interface AppStream {
  id: string;
  name: string;
  icon: string;
  outputDeviceId: string;
}

export type TabId = "output" | "input" | "apps";

export interface Tab {
  id: TabId;
  label: string;
}

export const TAB_COLORS: Record<TabId, string> = {
  output: "green",
  input:  "magenta",
  apps:   "yellow",
};

export interface PickerState {
  streamIndex: number;
  selectedIndex: number;
}
