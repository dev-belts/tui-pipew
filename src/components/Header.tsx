import React from "react";
import { Box, Text } from "ink";

export const Header: React.FC = () => (
  <Box borderStyle="single" borderColor="cyan" paddingLeft={2} paddingRight={2}>
    <Text bold color="cyan">
      🎵  PipeWire Audio Control
    </Text>
  </Box>
);
