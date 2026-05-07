"use client";

import Navbar from "@/components/Navbar";
import NextStepBanner from "@/components/NextStepBanner";

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white font-inter">
        {/* Hero */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 rounded-full px-3 py-1.5 text-sm font-medium mb-6">
              <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
              Our Story
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight mb-6">
              Built for People Who Deserve
              <br />
              <span className="text-blue-600">Better Property Guidance</span>
            </h1>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
              Smart Property Insights was born from a simple frustration:
              property is life-changing, but most people are expected to figure
              it out alone.
            </p>
          </div>
        </section>

        {/* Mission */}
        <section className="border-b border-gray-200 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-5">
                  Our Mission
                </h2>
                <p className="text-gray-600 text-lg leading-relaxed mb-5">
                  We believe every South African deserves access to clear,
                  honest, and practical property education — not just those who
                  can afford a financial advisor.
                </p>
                <p className="text-gray-600 leading-relaxed mb-5">
                  Whether you're renting your first apartment, trying to buy
                  your first home on a modest salary, or learning how property
                  can build your future wealth — we are here to make the journey
                  simple, guided, and achievable.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  No jargon. No gatekeeping. Just real advice that helps real
                  people make smarter decisions.
                </p>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-8">
                <div className="space-y-4">
                  {[
                    {
                      icon: "🎯",
                      title: "Purpose-driven",
                      desc: "Built to serve first-time buyers, renters, and beginner investors",
                    },
                    {
                      icon: "🇿🇦",
                      title: "South Africa-focused",
                      desc: "All advice, laws, and examples are relevant to the South African context",
                    },
                    {
                      icon: "📖",
                      title: "Education first",
                      desc: "We believe informed people make better decisions and avoid costly mistakes",
                    },
                    {
                      icon: "🤝",
                      title: "Community-centred",
                      desc: "Connecting buyers, sellers, renters, and trusted agents in one place",
                    },
                  ].map((item, i) => (
                    <div key={i} className="flex gap-4">
                      <span className="text-2xl flex-shrink-0">
                        {item.icon}
                      </span>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {item.title}
                        </p>
                        <p className="text-sm text-gray-500">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Founders */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-3">
                Meet the Founders
              </h2>
              <p className="text-gray-500">
                Two people who saw a gap and decided to fill it
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              {/* Founder 1 */}
              <div className="bg-gradient-to-br from-blue-50 to-white border border-blue-100 rounded-2xl p-8">
                <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold mb-5">
                  XL
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">
                  Xolani Lingela
                </h3>
                <p className="text-blue-600 font-medium mb-4">
                  Co-Founder & Product Lead
                </p>
                <p className="text-gray-600 leading-relaxed mb-5">
                  Xolani brings a deep passion for making financial literacy
                  accessible to everyday South Africans. Having experienced
                  firsthand how confusing the property market can be for
                  first-time buyers, he set out to build a platform that guides
                  people clearly — from their very first question to their first
                  property.
                </p>
                <a
                  href="mailto:xolanilingela264@gmail.com"
                  className="inline-flex items-center gap-2 text-sm text-blue-600 font-medium hover:text-blue-700"
                >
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
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  xolanilingela264@gmail.com
                </a>
              </div>
              {/* Founder 2 */}
              <div className="bg-gradient-to-br from-purple-50 to-white border border-purple-100 rounded-2xl p-8">
                <div className="w-20 h-20 bg-purple-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold mb-5">
                  MM
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">
                  Mamello Maliehe
                </h3>
                <p className="text-purple-600 font-medium mb-4">
                  Co-Founder & Operations Lead
                </p>
                <p className="text-gray-600 leading-relaxed mb-5">
                  Mamello is driven by a belief that opportunity should not
                  depend on who you know or where you grew up. She focuses on
                  building real connections between users, agents, and the
                  knowledge they need — ensuring that every person who visits
                  the platform leaves more empowered than when they arrived.
                </p>
                <a
                  href="mailto:mamellomaliehe5@gmail.com"
                  className="inline-flex items-center gap-2 text-sm text-purple-600 font-medium hover:text-purple-700"
                >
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
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  mamellomaliehe5@gmail.com
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="border-b border-gray-200 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-3">
                What We Stand For
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  icon: "🔍",
                  title: "Transparency",
                  desc: "We tell you the truth — including the hard parts. No sugarcoating, no hidden agendas.",
                },
                {
                  icon: "📚",
                  title: "Education",
                  desc: "Knowledge is the most powerful tool anyone can have in the property market.",
                },
                {
                  icon: "💪",
                  title: "Empowerment",
                  desc: "We exist to make you confident enough to make your own decisions — not dependent on us.",
                },
                {
                  icon: "🌍",
                  title: "Accessibility",
                  desc: "Property education should not cost money or require connections. It should be for everyone.",
                },
                {
                  icon: "🏆",
                  title: "Excellence",
                  desc: "Every piece of content, every tool, every recommendation is built to genuinely help.",
                },
                {
                  icon: "❤️",
                  title: "Care",
                  desc: "We care about outcomes. Your success in property matters to us personally.",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="bg-white border border-gray-200 rounded-xl p-6"
                >
                  <div className="text-3xl mb-3">{item.icon}</div>
                  <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-white py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <NextStepBanner />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Ready to start your property journey?
              </h2>
              <p className="text-gray-500 mb-6">
                Join thousands of South Africans making smarter property
                decisions.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <a
                  href="/journey-tracker"
                  className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                >
                  Start Your Journey
                </a>
                <a
                  href="/faq"
                  className="bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                >
                  Read FAQ
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
