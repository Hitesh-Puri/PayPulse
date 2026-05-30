import type { Meta, StoryObj } from "@storybook/react";
import { AsyncBoundary } from "./AsyncBoundary";

const meta: Meta<typeof AsyncBoundary> = {
  title: "Patterns/AsyncBoundary",
  component: AsyncBoundary,
  tags: ["autodocs"],
  args: {
    isLoading: false,
    error: null,
    isEmpty: false,
    children: <div style={{ padding: 24 }}>Loaded content goes here.</div>,
  },
};
export default meta;

type Story = StoryObj<typeof AsyncBoundary>;

export const Success: Story = {};
export const Loading: Story = { args: { isLoading: true } };
export const ErrorStory: Story = {
  name: "Error",
  args: { error: { message: "Failed to reach the payments API." } },
};
export const Empty: Story = { args: { isEmpty: true } };
