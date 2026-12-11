"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function RegistrationPendingContent() {
  const searchParams = useSearchParams();

  const email = searchParams.get("email") || "";

  const adminPhone = "+919940287799";

  const message = encodeURIComponent(
    `New Dealer Registration Approval Request

Email: ${email}

The user has completed email verification and is requesting account approval.

Please review the account in the admin dashboard.

Thank you!`
  );

  const whatsappUrl = `https://wa.me/${adminPhone}?text=${message}`;

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-lg p-10 text-center">
        <div className="text-6xl mb-4">✅</div>

        <h1 className="text-3xl font-bold mb-4">
          Registration Submitted
        </h1>

        <p className="text-gray-600 mb-2">
          Your email has been verified successfully.
        </p>

        <p className="text-gray-600 mb-8">
          Your account is currently waiting for admin approval.
        </p>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
          <p className="font-medium text-yellow-800">
            Status: Pending Approval
          </p>

          <p className="text-sm text-yellow-700 mt-2">
            Please notify our team via WhatsApp to speed up the approval process.
          </p>
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-3 rounded-lg mb-4 w-full"
        >
          📱 Notify Admin via WhatsApp
        </a>

        <Link
          href="/"
          className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg w-full"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default function RegistrationPendingPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RegistrationPendingContent />
    </Suspense>
  );
}