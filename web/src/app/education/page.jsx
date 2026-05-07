"use client";

import { educationCategories } from "@/data/educationModules";
import Navbar from "@/components/Navbar";
import NextStepBanner from "@/components/NextStepBanner";

export default function EducationHubPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white font-inter">
        {/* Hero */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 rounded-full px-3 py-1.5 text-sm font-medium mb-6">
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
                Education Hub
              </div>
              <h1 className="text-4xl lg:text-5xl font-semibold text-gray-900 tracking-tight mb-4">
                Learn Property the Simple Way
              </h1>
              <p className="text-lg text-gray-500 mb-6">
                Everything you need to know about property, explained in plain
                English. No jargon. No confusion. Just practical advice based on
                real life.
              </p>
              <NextStepBanner compact />
            </div>
          </div>
        </section>

        {/* Start Here Paths */}
        <section className="border-b border-gray-200 bg-gray-50">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 tracking-tight mb-3">
                Not Sure Where to Start?
              </h2>
              <p className="text-gray-500">
                Choose your goal and we will guide you
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  goal: "I want to buy my first property",
                  link: "/education/first-time-buyers",
                },
                { goal: "I want to rent a place", link: "/education/renting" },
                {
                  goal: "I want to move out for the first time",
                  link: "/education/young-adults",
                },
                {
                  goal: "I want to invest in property",
                  link: "/education/investors",
                },
                {
                  goal: "I want to sell my property",
                  link: "/education/sellers",
                },
                {
                  goal: "I am relocating and need guidance",
                  link: "/education/relocating",
                },
                {
                  goal: "I need help understanding affordability",
                  link: "/calculator",
                },
              ].map((item, idx) => (
                <a
                  key={idx}
                  href={item.link}
                  className="bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 transition-colors block text-center"
                >
                  <p className="text-base font-medium text-gray-900">
                    {item.goal}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 tracking-tight mb-3">
                Browse by Category
              </h2>
              <p className="text-gray-500">
                Explore topics organized by your property journey
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {educationCategories.map((category) => (
                <a
                  key={category.id}
                  href={`/education/${category.id}`}
                  className="bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 transition-colors block"
                >
                  <div className="text-4xl mb-4">{category.icon}</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {category.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    {category.description}
                  </p>
                  <span className="text-blue-600 text-sm font-medium inline-flex items-center gap-1">
                    Explore modules
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Why This Matters */}
        <section className="bg-gray-50">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 tracking-tight mb-3">
                Why Property Education Matters
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  title: "Avoid Costly Mistakes",
                  desc: "Most property mistakes happen because people do not know what to watch out for. Learn from others so you do not make the same errors.",
                },
                {
                  title: "Make Confident Decisions",
                  desc: "When you understand how property works, you can make choices based on facts, not fear or guesses.",
                },
                {
                  title: "Save Time and Money",
                  desc: "Knowing what questions to ask and what to look for saves you from wasting time on properties that will not work for you.",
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
      </div>
    </>
  );
}
