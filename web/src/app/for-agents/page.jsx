"use client";

import Navbar from "@/components/Navbar";

export default function ForAgentsPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white font-inter">
        {/* Hero */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 rounded-full px-3 py-1.5 text-sm font-medium mb-6">
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
                For Real Estate Agents
              </div>
              <h1 className="text-4xl lg:text-5xl font-semibold text-gray-900 tracking-tight mb-4">
                List Your Properties. Reach Informed Buyers.
              </h1>
              <p className="text-lg text-gray-500 mb-8">
                Smart Property Insights connects you with serious buyers who
                have already educated themselves and calculated their budgets.
                Showcase your listings professionally and capture high-quality
                leads.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <a
                  href="/agent/signup"
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Create Agent Account
                </a>
                <a
                  href="/agent/signin"
                  className="bg-white border border-gray-200 text-gray-900 px-6 py-3 rounded-lg font-medium hover:border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  Agent Sign In
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="border-b border-gray-200 bg-gray-50">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 tracking-tight mb-3">
                Why List on Smart Property Insights?
              </h2>
              <p className="text-gray-500">
                Reach buyers who are ready to make informed decisions
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  title: "Educated Buyers",
                  desc: "Your listings reach people who have already learned about property basics and understand the process.",
                },
                {
                  title: "Qualified Leads",
                  desc: "Buyers use our affordability calculator first, so they know what they can afford before contacting you.",
                },
                {
                  title: "Professional Listings",
                  desc: "Upload images, add detailed descriptions, and showcase your properties with a clean, modern design.",
                },
                {
                  title: "Easy Management",
                  desc: "Simple dashboard to add, edit, and manage all your listings in one place.",
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-gray-200 rounded-xl p-6"
                >
                  <h3 className="text-base font-semibold text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 tracking-tight mb-3">
                Agent Dashboard Features
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "Upload & Manage Listings",
                  features: [
                    "Add property title, price, and location",
                    "Upload images from your device",
                    "Add detailed descriptions",
                    "Mark properties as active, sold, or rented",
                  ],
                },
                {
                  title: "Track Your Listings",
                  features: [
                    "View all your active listings",
                    "Edit property details anytime",
                    "Delete listings when needed",
                    "See listing status at a glance",
                  ],
                },
                {
                  title: "Capture Leads",
                  features: [
                    "Receive inquiries from interested buyers",
                    "View contact details and budgets",
                    "See which properties get the most interest",
                    "Connect with serious buyers quickly",
                  ],
                },
              ].map((section, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-gray-200 rounded-xl p-6"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    {section.title}
                  </h3>
                  <ul className="space-y-2">
                    {section.features.map((feature, fidx) => (
                      <li
                        key={fidx}
                        className="flex items-start gap-2 text-sm text-gray-600"
                      >
                        <span className="text-gray-400 mr-1">-</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="border-b border-gray-200 bg-gray-50">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 tracking-tight mb-3">
                How It Works
              </h2>
            </div>
            <div className="grid md:grid-cols-4 gap-8">
              {[
                {
                  step: "1",
                  title: "Create Account",
                  desc: "Sign up as a real estate agent with your agency details",
                },
                {
                  step: "2",
                  title: "Add Listings",
                  desc: "Upload your properties with images and descriptions",
                },
                {
                  step: "3",
                  title: "Reach Buyers",
                  desc: "Your listings appear to educated, qualified buyers",
                },
                {
                  step: "4",
                  title: "Close Deals",
                  desc: "Receive leads and connect with serious buyers",
                },
              ].map((item, idx) => (
                <div key={idx} className="text-center">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-semibold text-lg">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-white">
          <div className="max-w-7xl mx-auto px-6 py-20 text-center">
            <h2 className="text-3xl font-semibold text-gray-900 tracking-tight mb-4">
              Ready to start listing your properties?
            </h2>
            <p className="text-gray-500 mb-8">
              Join Smart Property Insights today and reach buyers who are ready
              to make smart decisions
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a
                href="/agent/signup"
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Create Agent Account
              </a>
              <a
                href="/agent/signin"
                className="bg-white border border-gray-200 text-gray-900 px-6 py-3 rounded-lg font-medium hover:border-gray-300 hover:bg-gray-50 transition-colors"
              >
                Agent Sign In
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
