"use client";

interface LoginRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: () => void;
}

export default function LoginRequiredModal({
  isOpen,
  onClose,
  onLogin,
}: LoginRequiredModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">

      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">

        <h2 className="text-2xl font-bold mb-3">
          🔒 Login Required
        </h2>

        <p className="text-gray-600 mb-6">
          Please login to add products to your enquiry list,
          create wishlists, and receive quotations.
        </p>

        <div className="flex justify-center gap-3">

          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg"
          >
            Cancel
          </button>

          <button
            onClick={onLogin}
            className="
              px-5
              py-2
              bg-amber-500
              hover:bg-amber-600
              text-white
              rounded-lg
              font-medium
              "
          >
            Login
          </button>

        </div>

      </div>

    </div>
  );
}