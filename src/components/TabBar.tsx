import React from "react";
import { Box, Text } from "ink";
import type { Tab, TabId } from "../types.js";
import { TAB_COLORS } from "../types.js";

interface TabBarProps {
  tabs: Tab[];
  activeTabId: TabId;
}

export const TabBar: React.FC<TabBarProps> = ({ tabs, activeTabId }) => (
  <Box marginBottom={0}>
    {tabs.map((tab, i) => {
      const isActive = tab.id === activeTabId;
      const color = TAB_COLORS[tab.id];

      return (
        <Box key={tab.id} marginRight={1}>
          {isActive ? (
            <Box borderStyle="single" borderColor={color} paddingLeft={1} paddingRight={1}>
              <Text bold color={color}>
                {tab.label}
              </Text>
            </Box>
          ) : (
            <Box paddingLeft={1} paddingRight={1} paddingTop={1} paddingBottom={1}>
              <Text dimColor>{tab.label}</Text>
            </Box>
          )}
        </Box>
      );
    })}
  </Box>
);
