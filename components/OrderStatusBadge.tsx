export default function OrderStatusBadge({
  status,
}: {
  status: string;
}) {
  return (
    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
      {status}
    </span>
  );
}