import type { Meta, StoryObj } from "@storybook/react";
import { DataTable } from "./DataTable";
import { MoneyText } from "./MoneyText";
import { StatusBadge } from "./StatusBadge";
import type { BadgeStatus } from "./StatusBadge";

interface Row {
  id: string;
  customer: string;
  amountMinor: number;
  status: BadgeStatus;
}

const statuses: BadgeStatus[] = ["succeeded", "pending", "failed", "refunded"];
const rows: Row[] = Array.from({ length: 5000 }).map((_, i) => ({
  id: `txn_${i}`,
  customer: `Customer ${i}`,
  amountMinor: Math.round(Math.random() * 5_000_00),
  status: statuses[i % statuses.length],
}));

const meta: Meta<typeof DataTable<Row>> = {
  title: "Data/DataTable",
  component: DataTable,
  parameters: { layout: "fullscreen" },
};
export default meta;

type Story = StoryObj<typeof DataTable<Row>>;

export const Virtualized5000Rows: Story = {
  render: () => (
    <div style={{ padding: 24 }}>
      <DataTable<Row>
        rows={rows}
        rowKey={(r) => r.id}
        columns={[
          { key: "id", header: "ID", width: 120, render: (r) => r.id },
          { key: "customer", header: "Customer", render: (r) => r.customer },
          {
            key: "amount",
            header: "Amount",
            align: "right",
            render: (r) => <MoneyText value={{ amountMinor: r.amountMinor, currency: "USD" }} />,
          },
          { key: "status", header: "Status", width: 140, render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  ),
};
