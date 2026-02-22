import React from "react";
import { Box, Text } from "ink";

interface FooterProps {
  hints: readonly string[];
}

export const Footer: React.FC<FooterProps> = ({ hints }) => (
  <Box borderStyle="single" borderColor="gray" paddingLeft={1} paddingRight={1}>
    <Text dimColor>{hints.join("   ")}</Text>
  </Box>
);
