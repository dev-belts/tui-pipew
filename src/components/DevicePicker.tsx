import React from "react";
import { Box, Text } from "ink";
import type { AppStream, AudioDevice } from "../types.js";

interface DevicePickerProps {
  stream: AppStream;
  devices: AudioDevice[];
  selectedIndex: number;
}

export const DevicePicker: React.FC<DevicePickerProps> = ({
  stream,
  devices,
  selectedIndex,
}) => (
  <Box justifyContent="center" marginTop={1}>
    <Box
      flexDirection="column"
      borderStyle="double"
      borderColor="cyan"
      paddingLeft={3}
      paddingRight={3}
      paddingTop={1}
      paddingBottom={1}
      width={62}
    >
      {/* Title */}
      <Box marginBottom={1}>
        <Text bold color="cyan">
          Saída para:{"  "}{stream.icon} {stream.name}
        </Text>
      </Box>

      {/* Device list */}
      <Box flexDirection="column">
        {devices.map((device, i) => {
          const isCursor = i === selectedIndex;
          const isCurrent = device.id === stream.outputDeviceId;

          return (
            <Box key={device.id}>
              {/* Current stream device marker */}
              <Text color="green">{isCurrent ? "●" : " "}</Text>

              {/* Cursor marker */}
              <Text color="yellow">{isCursor ? "►" : " "}</Text>

              <Text> </Text>

              {/* Icon + Name */}
              <Text
                bold={isCursor}
                color={isCursor ? "white" : isCurrent ? "cyan" : undefined}
              >
                {device.icon}{"  "}{device.name}
              </Text>
            </Box>
          );
        })}
      </Box>

      {/* Hint bar */}
      <Box marginTop={1} borderStyle="single" borderColor="gray" paddingLeft={1}>
        <Text dimColor>↑↓ navegar   Enter selecionar   ESC cancelar</Text>
      </Box>
    </Box>
  </Box>
);
