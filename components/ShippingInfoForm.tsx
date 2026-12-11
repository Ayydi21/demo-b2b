"use client";

import { useState } from "react";

import toast from "react-hot-toast";
import {
  showSuccess,
  showError,
} from "@/src/lib/toast";


interface ShippingInfoFormProps {
  orderId: string;
  currentCourier?: string | null;
  currentTrackingNumber?: string | null;
}

export default function ShippingInfoForm({
  orderId,
  currentCourier,
  currentTrackingNumber,
}: ShippingInfoFormProps) {
  const [courierPartner, setCourierPartner] =
    useState(currentCourier || "");

  const [trackingNumber, setTrackingNumber] =
    useState(currentTrackingNumber || "");

  const [loading, setLoading] =
    useState(false);

  const saveShippingInfo = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "/api/orders/shipping",
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            orderId,
            courierPartner,
            trackingNumber,
          }),
        }
      );

      if (response.ok) {
        toast.dismiss();
        showSuccess(
          "Shipping details updated ✅"
        );

        window.location.reload();
      } else {
        const result =
          await response.json();

        toast.dismiss();

toast.error(
          result.error ||
            "Failed to update shipment"
        );
      }
    } catch (error) {
      console.error(error);

      toast.dismiss();

toast.error(
        "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">

      <input
        type="text"
        placeholder="Courier Partner"
        value={courierPartner}
        onChange={(e) =>
          setCourierPartner(
            e.target.value
          )
        }
        className="w-full border rounded p-2"
      />

      <input
        type="text"
        placeholder="Tracking Number"
        value={trackingNumber}
        onChange={(e) =>
          setTrackingNumber(
            e.target.value
          )
        }
        className="w-full border rounded p-2"
      />

      <button
        onClick={saveShippingInfo}
        disabled={loading}
        className="bg-green-600 text-white px-4 py-2 rounded w-full"
      >
        {loading
          ? "Saving..."
          : "Save Shipment"}
      </button>

    </div>
  );
}