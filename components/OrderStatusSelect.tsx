"use client";

export default function OrderStatusSelect({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const updateStatus = async (
    status: string
  ) => {
    await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: {
        "Content-Type":
          "application/json",
      },
      body: JSON.stringify({
        status,
      }),
    });

    window.location.reload();
  };

  return (
    <select
      defaultValue={currentStatus}
      onChange={(e) =>
        updateStatus(e.target.value)
      }
      className="border rounded px-2 py-1"
    >
      <option value="PENDING">
        PENDING
      </option>

      <option value="PAID">
        PAID
      </option>

      <option value="SHIPPED">
        SHIPPED
      </option>

      <option value="DELIVERED">
        DELIVERED
      </option>

      <option value="CANCELLED">
        CANCELLED
      </option>
    </select>
  );
}