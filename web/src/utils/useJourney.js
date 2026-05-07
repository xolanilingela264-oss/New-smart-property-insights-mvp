"use client";
import { useState, useEffect, useCallback, useRef } from "react";

// Central journey hook — single source of truth for all pages
export function useJourney() {
  const [journey, setJourney] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const fetchedRef = useRef(false);

  // Read user from localStorage on mount
  useEffect(() => {
    const stored =
      typeof window !== "undefined" ? localStorage.getItem("user") : null;
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {}
    }
    setLoading(false);
  }, []);

  // Fetch journey when user is known
  useEffect(() => {
    if (!user?.email) {
      setLoading(false);
      return;
    }
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    fetchJourney(user.email);
  }, [user]);

  const fetchJourney = async (email) => {
    try {
      const res = await fetch(
        `/api/journey?email=${encodeURIComponent(email)}`,
      );
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data.journey) {
        setJourney(data.journey);
        cacheJourney(data.journey);
      }
    } catch (e) {
      console.error("useJourney fetchJourney:", e);
    }
  };

  const cacheJourney = (j) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("journeyCache", JSON.stringify(j));
    }
  };

  const getCachedJourney = () => {
    try {
      const raw =
        typeof window !== "undefined"
          ? localStorage.getItem("journeyCache")
          : null;
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  // Track a user action → POST to /api/journey/track → refresh journey
  const trackAction = useCallback(
    async (action, metadata = {}) => {
      const email =
        user?.email ||
        (typeof window !== "undefined"
          ? (() => {
              try {
                return JSON.parse(localStorage.getItem("user") || "{}").email;
              } catch {
                return null;
              }
            })()
          : null);
      if (!email) return;
      try {
        const res = await fetch("/api/journey/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, action, metadata }),
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (data.journey) {
          setJourney(data.journey);
          cacheJourney(data.journey);
        }
      } catch (e) {
        console.error("useJourney trackAction:", e);
      }
    },
    [user],
  );

  // Directly update journey fields (e.g. after goal selection)
  const updateJourney = useCallback(
    async (fields) => {
      const email =
        user?.email ||
        (typeof window !== "undefined"
          ? (() => {
              try {
                return JSON.parse(localStorage.getItem("user") || "{}").email;
              } catch {
                return null;
              }
            })()
          : null);
      if (!email) return null;
      try {
        const res = await fetch("/api/journey", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, ...fields }),
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (data.journey) {
          setJourney(data.journey);
          cacheJourney(data.journey);
          return data.journey;
        }
      } catch (e) {
        console.error("useJourney updateJourney:", e);
      }
      return null;
    },
    [user],
  );

  // Refresh journey from API right now
  const refreshJourney = useCallback(() => {
    const email = user?.email;
    if (email) fetchJourney(email);
  }, [user]);

  return {
    journey,
    user,
    loading,
    trackAction,
    updateJourney,
    refreshJourney,
    getCachedJourney,
  };
}

// Standalone helper — read journey from cache (no hook needed)
export function getJourneyCache() {
  try {
    const raw =
      typeof window !== "undefined"
        ? localStorage.getItem("journeyCache")
        : null;
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Standalone helper — read user from localStorage (no hook needed)
export function getStoredUser() {
  try {
    const raw =
      typeof window !== "undefined" ? localStorage.getItem("user") : null;
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
