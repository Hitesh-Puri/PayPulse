import type { Preview } from "@storybook/react";
import "../src/styles/tokens.css";

const preview: Preview = {
  parameters: {
    backgrounds: {
      default: "paypulse-dark",
      values: [
        { name: "paypulse-dark", value: "#0b0f17" },
        { name: "paypulse-light", value: "#f5f7fb" },
      ],
    },
    controls: {
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    a11y: {
      element: "#storybook-root",
    },
  },
};

export default preview;
