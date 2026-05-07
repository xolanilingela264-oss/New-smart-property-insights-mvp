"use client";

import { useState, useEffect } from "react";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const [agent, setAgent] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);

    // Check if user or agent is logged in
    const userData = localStorage.getItem("user");
    const agentData = localStorage.getItem("agent");
    if (userData) setUser(JSON.parse(userData));
    if (agentData) setAgent(JSON.parse(agentData));

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("agent");
    localStorage.removeItem("journeyEmail");
    localStorage.removeItem("journeyCache");
    window.location.href = "/";
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 bg-white transition-all duration-200 ${
          scrolled
            ? "shadow-sm border-b border-gray-200"
            : "border-b border-gray-100"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <a href="/" className="flex items-center space-x-2">
              <span className="text-xl font-semibold text-gray-900">
                Smart Property Insights
              </span>
            </a>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-5">
              <a
                href="/"
                className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                Home
              </a>
              <a
                href="/education"
                className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                Learn
              </a>
              <a
                href="/properties"
                className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                Properties
              </a>
              <a
                href="/calculator"
                className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                Calculator
              </a>
              <a
                href="/find-agents"
                className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                Find Agents
              </a>
              <a
                href="/about"
                className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                About
              </a>
              <a
                href="/faq"
                className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                FAQ
              </a>
            </div>

            {/* Desktop Auth Buttons */}
            <div className="hidden md:flex items-center space-x-3">
              {user || agent ? (
                <>
                  {user && (
                    <a
                      href="/my-journey"
                      className="text-sm font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      My Dashboard
                    </a>
                  )}
                  {user && (
                    <a
                      href="/sell"
                      className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      Sell
                    </a>
                  )}
                  {agent && (
                    <a
                      href="/agent/dashboard"
                      className="text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      Agent Dashboard
                    </a>
                  )}
                  <button
                    onClick={handleSignOut}
                    className="text-sm font-medium text-gray-700 hover:text-gray-900"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <a
                    href="/signin"
                    className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                  >
                    Sign In
                  </a>
                  <a
                    href="/signup"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                  >
                    Sign Up
                  </a>
                  <a
                    href="/for-agents"
                    className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    For Agents
                  </a>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            >
              {mobileMenuOpen ? (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-4 space-y-3">
              <a
                href="/"
                className="block text-sm font-medium text-gray-700 hover:text-gray-900 py-2"
              >
                Home
              </a>
              <a
                href="/education"
                className="block text-sm font-medium text-gray-700 hover:text-gray-900 py-2"
              >
                Learn
              </a>
              <a
                href="/properties"
                className="block text-sm font-medium text-gray-700 hover:text-gray-900 py-2"
              >
                Properties
              </a>
              <a
                href="/calculator"
                className="block text-sm font-medium text-gray-700 hover:text-gray-900 py-2"
              >
                Calculators
              </a>
              <a
                href="/find-agents"
                className="block text-sm font-medium text-gray-700 hover:text-gray-900 py-2"
              >
                Find Agents
              </a>
              <a
                href="/about"
                className="block text-sm font-medium text-gray-700 hover:text-gray-900 py-2"
              >
                About Us
              </a>
              <a
                href="/faq"
                className="block text-sm font-medium text-gray-700 hover:text-gray-900 py-2"
              >
                FAQ
              </a>
              <a
                href="/journey-tracker"
                className="block text-sm font-medium text-gray-700 hover:text-gray-900 py-2"
              >
                Journey Tracker
              </a>

              <div className="pt-3 border-t border-gray-200 space-y-3">
                {user || agent ? (
                  <>
                    {user && (
                      <a
                        href="/my-journey"
                        className="block text-sm font-semibold text-blue-700 bg-blue-50 px-3 py-2 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        📊 My Dashboard
                      </a>
                    )}
                    {user && (
                      <a
                        href="/sell"
                        className="block text-sm font-medium text-gray-700 hover:text-gray-900 py-2"
                      >
                        🏷️ Sell a Property
                      </a>
                    )}
                    {agent && (
                      <a
                        href="/agent/dashboard"
                        className="block text-sm font-medium text-blue-600 hover:text-blue-700 py-2"
                      >
                        Agent Dashboard
                      </a>
                    )}
                    <button
                      onClick={handleSignOut}
                      className="block w-full text-left text-sm font-medium text-gray-700 hover:text-gray-900 py-2"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <a
                      href="/signin"
                      className="block text-sm font-medium text-gray-700 hover:text-gray-900 py-2"
                    >
                      Sign In
                    </a>
                    <a
                      href="/signup"
                      className="block bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 text-center"
                    >
                      Sign Up
                    </a>
                    <a
                      href="/for-agents"
                      className="block text-sm font-medium text-blue-600 hover:text-blue-700 py-2"
                    >
                      For Agents
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
      {/* Spacer to prevent content from hiding under fixed navbar */}
      <div className="h-16"></div>
    </>
  );
}
