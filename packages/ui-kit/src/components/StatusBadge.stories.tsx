import type { Meta, StoryObj } from "@storybook/react";
import { StatusBadge } from "./StatusBadge";

const meta: Meta<typeof StatusBadge> = {
  title: "Data/StatusBadge",
  component: StatusBadge,
  tags: ["autodocs"],
  args: { status: "succeeded" },
  argTypes: {
    status: {
      control: "select",
      options: ["pending", "succeeded", "failed", "refunded", "disputed", "processing", "paid"],
    },
  },
};
export default meta;

type Story = StoryObj<typeof StatusBadge>;

export const Succeeded: Story = {};
export const Pending: Story = { args: { status: "pending" } };
export const Failed: Story = { args: { status: "failed" } };
export const Disputed: Story = { args: { status: "disputed" } };
