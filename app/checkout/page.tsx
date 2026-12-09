"use client";

import { useCartStore } from "@/store/cartStore";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function CheckoutPage() {
  const router = useRouter();

  const { data: session } =
    useSession();

  const [addresses, setAddresses] =
    useState<any[]>([]);

  const [
    selectedAddress,
    setSelectedAddress,
  ] = useState("");

  const items = useCartStore(
    (state) => state.items
  );

  const clearCart = useCartStore(
    (state) => state.clearCart
  );

  const total = items.reduce(
    (sum, item) =>
      sum +
      item.price * item.quantity,
    0
  );

  useEffect(() => {
    if (session?.user) {
      loadAddresses();
    }
  }, [session]);

  const loadAddresses =
    async () => {
      const response =
        await fetch(
          "/api/addresses"
        );

      const data =
        await response.json();

      const userAddresses =
        data.filter(
          (address: any) =>
            address.userId ===
            (session?.user as any)
              ?.id
        );

      setAddresses(
        userAddresses
      );

      if (
        userAddresses.length > 0
      ) {
        setSelectedAddress(
          userAddresses[0].id
        );
      }
    };

  const placeOrder =
    async () => {
      try {
        if (
          items.length === 0
        ) {
          toast.dismiss();

          showError(
            "Cart is empty"
          );
          return;
        }

        if (
          !selectedAddress
        ) {
          toast.dismiss();

          showError(
            "Please select a delivery address"
          );
          return;
        }

        const shippingAddress =
          addresses.find(
            (address) =>
              address.id ===
              selectedAddress
          );

        const razorpayOrder =
          await fetch(
            "/api/payment/create-order",
            {
              method: "POST",
              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify(
                {
                  amount: total,
                }
              ),
            }
          );

        const orderData =
          await razorpayOrder.json();

        const options = {
          key:
            process.env
              .NEXT_PUBLIC_RAZORPAY_KEY_ID,

          amount:
            orderData.amount,

          currency:
            orderData.currency,

          name:
            "E-Commerce App",

          description:
            "Order Payment",

          order_id:
            orderData.id,

          handler:
            async function (
              response: any
            ) {
              const orderResponse =
                await fetch(
                  "/api/orders",
                  {
                    method:
                      "POST",

                    headers:
                      {
                        "Content-Type":
                          "application/json",
                      },

                    body:
                      JSON.stringify(
                        {
                          total,

                          shippingAddress,

                          items:
                            items.map(
                              (
                                item
                              ) => ({
                                productId:
                                  item.id,

                                quantity:
                                  item.quantity,

                                price:
                                  item.price,
                              })
                            ),

                          razorpayPaymentId:
                            response.razorpay_payment_id,

                          razorpayOrderId:
                            response.razorpay_order_id,
                        }
                      ),
                  }
                );

              if (
                orderResponse.ok
              ) {
                clearCart();
                toast.dismiss();
                showSuccess(
                  "Order placed successfully 🎉"
                );

                router.push(
                  "/order-success"
                );
              } else {
                toast.dismiss();

toast.error(
                  "Failed to create order"
                );
              }
            },

          theme: {
            color:
              "#2563eb",
          },
        };

        const paymentObject =
          new (
            window as any
          ).Razorpay(
            options
          );

        paymentObject.open();
      } catch (error) {
        console.error(
          error
        );

        toast.dismiss();

toast.error(
          "Payment failed"
        );
      }
    };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      <h1 className="text-4xl font-bold mb-10">
        Checkout
      </h1>

      <div className="grid lg:grid-cols-3 gap-8">

        <div className="lg:col-span-2">

          <div className="border rounded-xl p-6 bg-white shadow mb-6">

            <h2 className="text-2xl font-bold mb-4">
              Delivery Address
            </h2>

            {addresses.length ===
            0 ? (
              <div>
                <p className="text-red-500">
                  No address found.
                </p>

                <a
                  href="/profile/addresses"
                  className="text-blue-600 underline"
                >
                  Add Address
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map(
                  (address) => (
                    <label
                      key={
                        address.id
                      }
                      className="border rounded-lg p-4 flex gap-3 cursor-pointer"
                    >
                      <input
                        type="radio"
                        checked={
                          selectedAddress ===
                          address.id
                        }
                        onChange={() =>
                          setSelectedAddress(
                            address.id
                          )
                        }
                      />

                      <div>
                        <p className="font-bold">
                          {
                            address.fullName
                          }
                        </p>

                        <p>
                          {
                            address.phone
                          }
                        </p>

                        <p>
                          {
                            address.addressLine1
                          }
                        </p>
                      </div>
                    </label>
                  )
                )}
              </div>
            )}
          </div>

        </div>

        <div className="border rounded-xl p-6 bg-white shadow h-fit">

          <h2 className="text-2xl font-bold">
            Order Summary
          </h2>

          <div className="mt-4 flex justify-between">
            <span>
              Items
            </span>

            <span>
              {items.length}
            </span>
          </div>

          <div className="mt-2 flex justify-between font-bold text-xl">
            <span>
              Total
            </span>

            <span>
              ₹{" "}
              {total.toFixed(
                2
              )}
            </span>
          </div>

          <button
            onClick={
              placeOrder
            }
            className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-semibold"
          >
            Pay Now
          </button>

        </div>

      </div>

    </div>
  );
}