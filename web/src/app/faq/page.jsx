"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import NextStepBanner from "@/components/NextStepBanner";

const FAQS = [
  {
    category: "Getting Started",
    items: [
      {
        q: "What is Smart Property Insights?",
        a: "Smart Property Insights is a South African property education and guidance platform. We help first-time buyers, renters, investors, and sellers understand the property market through clear education, smart calculators, curated listings, and personalised journey tracking — all in one place.",
      },
      {
        q: "Is this platform free to use?",
        a: "Yes! The core platform — including the education hub, calculators, property listings, journey tracker, and agent finder — is completely free. Some advanced learning modules are marked as Premium, which requires a one-time upgrade.",
      },
      {
        q: "Do I need to create an account?",
        a: "You can browse the platform without an account. However, to track your property journey, get personalised guidance, save your progress, and receive recommendations, you will need a free account.",
      },
      {
        q: "What is the Journey Tracker?",
        a: "The Journey Tracker is your personalised property roadmap. You tell us your goal (buying, renting, investing, selling, or relocating) and your situation, and the platform guides you step by step with recommendations, warnings, and next actions — all specific to you.",
      },
    ],
  },
  {
    category: "Buying a Property",
    items: [
      {
        q: "How do I know if I can afford a property?",
        a: "Use our Bond Affordability Calculator. Enter your monthly income, expenses, and available deposit. The calculator will show you how much you can borrow, what your monthly repayment would be, and your total property budget. As a rule, your bond repayment should not exceed 30% of your gross monthly income.",
      },
      {
        q: "What costs are involved beyond the property price?",
        a: "Buyers often forget about transfer duties (a tax paid to SARS based on property value), bond registration costs (paid to the bank's attorneys), conveyancing fees (paid to the transfer attorneys), and moving costs. These can add 8–12% onto the property price. Our Hidden Costs module covers this in detail.",
      },
      {
        q: "What is bond pre-approval and do I need it?",
        a: "Bond pre-approval is when a bank confirms in advance how much they are willing to lend you, based on your income and credit profile. It is not legally required, but it is highly recommended — it shows sellers you are serious and gives you a clear budget. Our education module 'Why Pre-Approval Matters' explains the full process.",
      },
      {
        q: "What is a deposit and how much do I need?",
        a: "A deposit is the upfront cash contribution you make toward the property price. Banks typically require at least 10% deposit, though some cases allow 0–5% for qualifying buyers. The more deposit you have, the lower your bond amount and monthly repayment will be.",
      },
    ],
  },
  {
    category: "Renting",
    items: [
      {
        q: "How much rent can I afford?",
        a: "A safe guideline is that rent should not exceed 30% of your disposable income (income minus non-housing expenses). Use our Rent Affordability Calculator to get your specific number. Spending more than 40% on rent typically leads to financial stress.",
      },
      {
        q: "What should I check before signing a lease?",
        a: "Always check: the exact rent amount and escalation clause, who pays for utilities, the deposit amount (maximum one month's rent by law), the notice period, whether pets are allowed, and what maintenance responsibilities are yours. Our 'What to Check Before Signing a Lease' module covers every point in detail.",
      },
      {
        q: "Can a landlord keep my deposit?",
        a: "A landlord can deduct from your deposit only for documented damage beyond normal wear and tear. They must provide an itemised statement within 14 days of you vacating. If they fail to do so, or withhold unreasonably, you have legal recourse under the Rental Housing Act.",
      },
    ],
  },
  {
    category: "Selling",
    items: [
      {
        q: "Should I sell privately or use an agent?",
        a: "Both options have merit. Selling privately saves you the agent commission (typically 5–6% of sale price), but requires you to handle marketing, viewings, negotiations, and paperwork. Using an agent provides professional exposure, negotiation skills, and legal guidance. Our Seller Flow helps you decide based on your specific situation.",
      },
      {
        q: "How do I price my property correctly?",
        a: "Pricing is the most critical decision when selling. Overpricing causes your listing to go stale — buyers notice when a property sits on the market too long. Research comparable recent sales in your area, consider your property's condition, and use our Selling Calculator for a data-driven starting point.",
      },
      {
        q: "How do I list my property on Smart Property Insights?",
        a: "If you have an agent account, you can log in and add listings from your dashboard. Private sellers can use the 'Sell' feature accessible from your main menu after signing up — it takes less than 3 minutes to publish a listing.",
      },
    ],
  },
  {
    category: "Platform & Technical",
    items: [
      {
        q: "How do I contact an agent?",
        a: "Visit our 'Find Agents' page to browse verified property professionals. You can view their active listings, contact them via email or phone directly from the platform. Contacting an agent also updates your journey progress score.",
      },
      {
        q: "Is my personal data safe?",
        a: "Yes. We do not sell or share your personal information with third parties. Your journey data, contact details, and survey responses are used solely to improve your experience on the platform.",
      },
      {
        q: "I found a bug or have a suggestion — who do I contact?",
        a: "We welcome all feedback! Please email us directly at xolanilingela264@gmail.com or mamellomaliehe5@gmail.com. We read every message and use your input to improve the platform.",
      },
    ],
  },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors"
      >
        <span className="font-semibold text-gray-900 pr-4 text-sm">{q}</span>
        <svg
          className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {open && (
        <div className="px-5 pb-5 border-t border-gray-100 bg-gray-50">
          <p className="text-sm text-gray-600 leading-relaxed pt-4">{a}</p>
        </div>
      )}
    </div>
  );
}

export default function FAQPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white font-inter">
        {/* Header */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 rounded-full px-3 py-1.5 text-sm font-medium mb-5">
              <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
              Frequently Asked Questions
            </div>
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-4">
              Your Questions, Answered
            </h1>
            <p className="text-lg text-gray-500">
              Can't find what you're looking for? Email us directly — we respond
              to every message.
            </p>
          </div>
        </section>

        {/* Next Step Banner */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <NextStepBanner compact />
        </div>

        {/* FAQ Sections */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
          {FAQS.map((section) => (
            <div key={section.category}>
              <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                {section.category}
              </h2>
              <div className="space-y-3">
                {section.items.map((item) => (
                  <FAQItem key={item.q} q={item.q} a={item.a} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Contact Section */}
        <section className="bg-gray-50 border-t border-gray-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              Still have questions?
            </h2>
            <p className="text-gray-500 mb-8">
              Our co-founders personally respond to every message. Don't
              hesitate to reach out.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <a
                href="mailto:xolanilingela264@gmail.com"
                className="flex items-center gap-3 bg-white border border-gray-200 text-gray-700 px-6 py-4 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                <svg
                  className="w-5 h-5 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <div className="text-left">
                  <p className="text-xs text-gray-500 font-medium">
                    Xolani Lingela
                  </p>
                  <p className="text-sm font-semibold text-blue-600">
                    xolanilingela264@gmail.com
                  </p>
                </div>
              </a>
              <a
                href="mailto:mamellomaliehe5@gmail.com"
                className="flex items-center gap-3 bg-white border border-gray-200 text-gray-700 px-6 py-4 rounded-xl hover:border-purple-300 hover:bg-purple-50 transition-colors"
              >
                <svg
                  className="w-5 h-5 text-purple-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <div className="text-left">
                  <p className="text-xs text-gray-500 font-medium">
                    Mamello Maliehe
                  </p>
                  <p className="text-sm font-semibold text-purple-600">
                    mamellomaliehe5@gmail.com
                  </p>
                </div>
              </a>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              <a
                href="/survey"
                className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
              >
                Give Feedback →
              </a>
              <a
                href="/about"
                className="bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
              >
                About Us
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
