"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { Loader } from "lucide-react";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    let script = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );

    if (!script) {
      script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }

    script.addEventListener("load", () => resolve(!!window.Razorpay), {
      once: true,
    });

    script.addEventListener("error", () => resolve(false), { once: true });

    // Handle the case where the script loaded
    // before event listeners were attached.
    if (window.Razorpay) {
      resolve(true);
    }
  });
}

export default function RazorpayCheckoutButton({
  productId,
  slug,
  productTitle,
  quantity = 1,
}) {
  const router = useRouter();
  const { user, isLoggedIn, isLoading } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleCheckout() {
    if (isLoading || loading) return;

    if (!isLoggedIn || !user) {
      router.push("/login");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      // 1. Load Razorpay Checkout script
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout.");
      }

      // 2. Create order on backend
      const orderResponse = await fetch("/api/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          slug,
          quantity,
        }),
      });

      const orderData = await orderResponse.json();

      if (orderResponse.status === 401) {
        router.push("/login");
        return;
      }

      if (!orderResponse.ok || !orderData.success) {
        throw new Error(orderData.message || "Unable to create payment order.");
      }

      // 3. Configure Razorpay Checkout
      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Sonar Maati",
        description: productTitle,
        order_id: orderData.order_id,

        // 4. Handle successful checkout response
        handler: async function (response) {
          try {
            setMessage("Verifying payment...");

            // 5. Verify payment on backend
            const verifyResponse = await fetch("/api/verify-payment", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(response),
            });

            const verifyData = await verifyResponse.json();

            if (verifyResponse.status === 401) {
              setMessage(
                "Payment confirmation is pending. Please login again.",
              );

              router.push("/login");
              return;
            }

            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(
                verifyData.message || "Unable to verify payment.",
              );
            }

            // 6. Check captured payment status
            if (verifyData.paid === true) {
              setMessage("Payment successful!");

              // Redirect to your order success page
              // router.push(`/order-success/${verifyData.order_id}`);
            } else {
              setMessage(
                "Payment verification completed, but payment is not captured yet. Please wait for confirmation.",
              );
            }
          } catch (error) {
            console.error("Payment verification error:", error);

            setMessage(
              "Payment confirmation is pending. Please don't retry the payment immediately. Check your order status.",
            );
          } finally {
            setLoading(false);
          }
        },

        prefill: {
          name: user.name || "",
          email: user.email || "",
        },

        theme: {
          color: "#0F766E",
        },

        // 7. Handle checkout dismissal
        modal: {
          ondismiss: function () {
            setMessage("Payment cancelled.");
            setLoading(false);
          },
        },
      };

      // 8. Open Razorpay Checkout
      const razorpay = new window.Razorpay(options);

      // 9. Handle payment failure
      razorpay.on("payment.failed", function (response) {
        console.error("Razorpay payment failed:", response.error);

        setMessage(
          response.error?.description || "Payment failed. Please try again.",
        );

        setLoading(false);
      });

      razorpay.open();
    } catch (error) {
      console.error("Checkout error:", error);

      setMessage(error.message || "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleCheckout}
        disabled={isLoading || loading}
        className="rounded-lg bg-teal-700 px-6 py-3 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50 flex justify-center"
      >
        {isLoading ? (
          <Loader className="animate-spin" />
        ) : loading ? (
          <Loader className="animate-spin" />
        ) : isLoggedIn ? (
          "Buy Now"
        ) : (
          "Login to Buy"
        )}
      </button>

      {message && (
        <p className="mt-3 text-sm" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
