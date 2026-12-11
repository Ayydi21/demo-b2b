import Link from "next/link";

export default function OrderSuccessPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-20">

      <div className="bg-white shadow-lg rounded-2xl p-10 text-center">

        <div className="text-7xl">
          ✅
        </div>

        <h1 className="text-5xl font-bold text-green-600 mt-6">
          Order Placed Successfully
        </h1>

        <p className="text-gray-600 mt-4">
          Thank you for shopping with us.
        </p>

        <div className="mt-10 flex justify-center gap-4">

          <Link href="/products">
            <button className="bg-blue-600 text-white px-6 py-3 rounded-lg">
              Continue Shopping
            </button>
          </Link>

          <Link href="/orders">
            <button className="bg-slate-900 text-white px-6 py-3 rounded-lg">
              View Orders
            </button>
          </Link>

        </div>

      </div>

    </div>
  );
}