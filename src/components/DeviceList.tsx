import React from "react";
import { Box, Text } from "ink";
import type { AudioDevice } from "../types.js";

interface DeviceListProps {
  devices: AudioDevice[];
  selectedIndex: number;
  accentColor: string;
}

export const DeviceList: React.FC<DeviceListProps> = ({ devices, selectedIndex, accentColor }) => (
  <Box flexDirection="column">
    {devices.map((device, i) => {
      const isCursor = i === selectedIndex;
      const isDefault = device.isDefault;

      return (
        <Box key={device.id} paddingLeft={1}>
          {/* Cursor marker */}
          <Text color="yellow">{isCursor ? "►" : " "}</Text>

          <Text> </Text>

          {/* Icon + Name — accent color when default, white when cursor, dim otherwise */}
          <Text
            bold={isDefault || isCursor}
            color={isDefault ? accentColor : isCursor ? "white" : undefined}
          >
            {device.icon}{"  "}{device.name}
          </Text>

          {/* Default badge */}
          {isDefault && (
            <>
              <Text>{"  "}</Text>
              <Text bold backgroundColor={accentColor} color="black">
                {" PADRÃO "}
              </Text>
            </>
          )}
        </Box>
      );
    })}
  </Box>
);
