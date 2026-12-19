import { ColorSchemeScript, MantineProvider } from "@mantine/core";
import type { Preview } from "@storybook/tanstack-react";
import { themes } from "storybook/theming";
import { theme } from "#/theme";
import "@mantine/core/styles.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: "centered",
    docs: {
      theme: themes.dark,
    },
  },
  decorators: [
    (Story, context) => {
      const scheme = (context.globals.theme || "dark") as "light" | "dark";
      return (
        <MantineProvider theme={theme} forceColorScheme={scheme}>
          <ColorSchemeScript />
          <Story />
        </MantineProvider>
      );
    },
  ],
  globalTypes: {
    theme: {
      name: "Theme",
      description: "Mantine color scheme",
      toolbar: {
        icon: "mirror",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
      },
    },
  },
  tags: ["autodocs"],
  initialGlobals: { theme: "dark" },
};

export default preview;
