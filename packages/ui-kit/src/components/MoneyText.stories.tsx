import type { Meta, StoryObj } from "@storybook/react";
import { MoneyText } from "./MoneyText";

const meta: Meta<typeof MoneyText> = {
  title: "Data/MoneyText",
  component: MoneyText,
  tags: ["autodocs"],
  args: { value: { amountMinor: 1234567, currency: "USD" }, locale: "en-US" },
};
export default meta;

type Story = StoryObj<typeof MoneyText>;

export const USD: Story = {};
export const JPY: Story = { args: { value: { amountMinor: 1234567, currency: "JPY" }, locale: "ja-JP" } };
export const INR: Story = { args: { value: { amountMinor: 1234567, currency: "INR" }, locale: "en-IN" } };
export const NegativeSigned: Story = {
  args: { value: { amountMinor: -45000, currency: "USD" }, signed: true },
};
