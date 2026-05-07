"use client";

import { educationCategories, educationModules } from "@/data/educationModules";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";

export default function CategoryPage({ params }) {
  const [user, setUser] = useState(null);
  const category = educationCategories.find((c) => c.id === params.category);
  const modules = educationModules[params.category] || [];

  useEffect(() => {
    const userData =
      typeof window !== "undefined" ? localStorage.getItem("user") : null;
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  if (!category) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Category Not Found
            </h1>
            <a href="/education" className="text-blue-600 hover:text-blue-700">
              ← Back to Education Hub
            </a>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white font-inter">
        {/* Header */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-7xl mx-auto px-6 py-12">
            <a
              href="/education"
              className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6"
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
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to Education Hub
            </a>
            <div className="flex items-start gap-4 mb-4">
              <div className="text-5xl">{category.icon}</div>
              <div>
                <h1 className="text-4xl font-semibold text-gray-900 tracking-tight mb-3">
                  {category.title}
                </h1>
                <p className="text-lg text-gray-500">{category.description}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Modules */}
        <section className="bg-gray-50">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 tracking-tight mb-2">
                Learning Modules
              </h2>
              <p className="text-gray-500">
                {modules.length} modules to help you understand{" "}
                {category.title.toLowerCase()}
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {modules.map((module) => {
                const isLocked = module.isPremium && !user?.premium_access;
                const slug = module.id;

                return (
                  <a
                    key={module.id}
                    href={`/education/${params.category}/${slug}`}
                    className={`bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 transition-colors block ${
                      isLocked ? "relative" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <span
                        className={`${
                          module.isPremium
                            ? "bg-blue-50 text-blue-600"
                            : "bg-white border border-gray-200 text-gray-700"
                        } rounded-full px-3 py-1 text-xs font-medium inline-flex items-center gap-1.5`}
                      >
                        {module.isPremium ? "★ Premium" : "✓ Free"}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-gray-900 mb-2">
                      {module.title}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {module.isPremium && isLocked
                        ? module.preview ||
                          "Unlock to access this premium content"
                        : "Learn the essentials in simple language"}
                    </p>
                    {isLocked && (
                      <div className="mt-4 flex items-center gap-2">
                        <svg
                          className="w-4 h-4 text-gray-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                          />
                        </svg>
                        <span className="text-xs text-gray-500">
                          Premium required
                        </span>
                      </div>
                    )}
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
