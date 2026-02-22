import React from "react";
import { Box, Text } from "ink";
import type { AppStream, AudioDevice } from "../types.js";

interface AppStreamListProps {
  streams: AppStream[];
  devices: AudioDevice[];
  selectedIndex: number;
}

function findDevice(deviceId: string, devices: AudioDevice[]): AudioDevice | undefined {
  return devices.find((d) => d.id === deviceId);
}

export const AppStreamList: React.FC<AppStreamListProps> = ({
  streams,
  devices,
  selectedIndex,
}) => (
  <Box flexDirection="column">
    {streams.map((stream, i) => {
      const isCursor = i === selectedIndex;
      const device = findDevice(stream.outputDeviceId, devices);
      const deviceLabel = device ? `${device.icon} ${device.name}` : "Desconhecido";

      return (
        <Box key={stream.id} paddingLeft={1}>
          {/* Cursor marker */}
          <Text color="yellow">{isCursor ? "►" : " "}</Text>

          <Text> </Text>

          {/* App icon + name */}
          <Text bold={isCursor} color={isCursor ? "white" : undefined}>
            {stream.icon}{"  "}{stream.name.padEnd(22)}
          </Text>

          {/* Arrow */}
          <Text dimColor>{"→  "}</Text>

          {/* Current output device */}
          <Text color="cyan">{deviceLabel}</Text>

          {/* Hint to open picker */}
          {isCursor && <Text dimColor>{"  [Enter para mudar]"}</Text>}
        </Box>
      );
    })}
  </Box>
);
