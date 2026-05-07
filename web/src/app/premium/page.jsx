"use client";

import { useState, useEffect } from "react";

export default function PremiumPage() {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    plan: "Premium Education Access",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      setFormData({
        ...formData,
        fullName: parsedUser.full_name || "",
        email: parsedUser.email || "",
        phone: parsedUser.phone || "",
      });
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      window.location.href = "/signin?redirect=/premium";
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          planName: formData.plan,
          amount: 299.0,
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Payment failed");
      }

      localStorage.setItem("user", JSON.stringify(data.user));
      setSuccess(true);

      setTimeout(() => {
        window.location.href = "/education";
      }, 2000);
    } catch (error) {
      console.error("Payment error:", error);
      alert("Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (user?.premium_access) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center py-12 px-6 font-inter">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-8 h-8 text-blue-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-semibold text-gray-900 mb-3">
            You already have Premium!
          </h1>
          <p className="text-gray-500 mb-8">
            Enjoy unlimited access to all premium content
          </p>
          <a
            href="/education"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Browse Premium Content
          </a>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center py-12 px-6 font-inter">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-8 h-8 text-blue-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-semibold text-gray-900 mb-3">
            Payment Successful!
          </h1>
          <p className="text-gray-500 mb-2">Welcome to Premium Access</p>
          <p className="text-sm text-gray-500">
            Redirecting to Education Hub...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-inter">
      <section className="border-b border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-16">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 rounded-full px-3 py-1.5 text-sm font-medium mb-6">
              <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
              Premium Access
            </div>
            <h1 className="text-4xl lg:text-5xl font-semibold text-gray-900 tracking-tight mb-4">
              Unlock Advanced Property Insights
            </h1>
            <p className="text-lg text-gray-500 mb-8">
              Get access to investor strategies, deal analysis tools, and
              premium content that serious property buyers and investors need
            </p>
          </div>
        </div>
      </section>

      <section className="bg-gray-50">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Benefits */}
            <div className="bg-white border border-gray-200 rounded-xl p-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                What's Included
              </h2>
              <ul className="space-y-4">
                {[
                  "Access to all premium learning modules",
                  "Advanced investor strategies and deal analysis",
                  "How to find undervalued properties",
                  "Calculate real profit on property deals",
                  "Identify winning investment areas",
                  "Avoid expensive beginner traps",
                  "Long-term wealth building strategies",
                  "Lifetime access to all current and future premium content",
                ].map((benefit, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <svg
                      className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="text-sm text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Payment Form */}
            <div className="bg-white border border-gray-200 rounded-xl p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  Premium Education Access
                </h2>
                <p className="text-4xl font-semibold text-gray-900">R 299</p>
                <p className="text-sm text-gray-500 mt-1">
                  One-time payment, lifetime access
                </p>
              </div>

              {!user && (
                <div className="mb-6 bg-blue-50 border border-blue-100 rounded-lg p-4">
                  <p className="text-sm text-gray-700">
                    You need to{" "}
                    <a
                      href="/signin?redirect=/premium"
                      className="text-blue-600 font-medium"
                    >
                      sign in
                    </a>{" "}
                    or{" "}
                    <a
                      href="/signup?redirect=/premium"
                      className="text-blue-600 font-medium"
                    >
                      create an account
                    </a>{" "}
                    first
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="border-t border-gray-200 pt-4 mt-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Plan</span>
                    <span className="font-medium text-gray-900">
                      Premium Education Access
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-semibold">
                    <span className="text-gray-900">Total</span>
                    <span className="text-gray-900">R 299.00</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !user}
                  className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 mt-6"
                >
                  {loading ? "Processing..." : "Complete Payment (MVP)"}
                </button>

                <p className="text-xs text-gray-500 text-center mt-4">
                  This is a simulated MVP payment. In production, this would
                  integrate with a real payment gateway.
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
