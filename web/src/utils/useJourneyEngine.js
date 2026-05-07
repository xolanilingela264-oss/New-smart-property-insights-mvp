/**
 * useJourneyEngine — Real-time client-side journey intelligence hook
 *
 * Features:
 * - Loads journey from localStorage + API (background sync)
 * - Tracks any action and updates scores instantly (client-side preview)
 * - Posts to /api/journey/track for server persistence
 * - Exposes guidance, scores, and smart lead trigger check
 */
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  calcIntentScore,
  calcBehaviorScore,
  calcTimingScore,
  calcLeadQuality,
  getIntentLabel,
  calcAffordability,
  generateGuidance,
  calcPropertyMatchScore,
  getPmsLabel,
  shouldTriggerSmartLead,
} from "@/app/api/utils/scoring";

function parseJsonField(field, fallback) {
  if (!field) return fallback;
  if (typeof field === "object") return field;
  try {
    return JSON.parse(field);
  } catch {
    return fallback;
  }
}

function enrichJourney(raw) {
  if (!raw) return null;
  return {
    ...raw,
    answers: parseJsonField(raw.answers, {}),
    actions_taken: parseJsonField(raw.actions_taken, []),
    modules_viewed: Array.isArray(raw.modules_viewed) ? raw.modules_viewed : [],
    properties_viewed: Array.isArray(raw.properties_viewed)
      ? raw.properties_viewed
      : [],
  };
}

function computeClientScores(j) {
  if (!j)
    return {
      intentScore: 0,
      behaviorScore: 0,
      timingScore: 0,
      lq: 0,
      intentLabel: "COLD",
      affordability: null,
      guidance: null,
    };
  const intentScore = calcIntentScore(j);
  const behaviorScore = calcBehaviorScore(j);
  const timingScore = calcTimingScore(j);
  const lq = calcLeadQuality(intentScore, behaviorScore, timingScore);
  const intentLabel = getIntentLabel(lq);
  const answers = j.answers || {};
  const income =
    parseFloat(j.income || 0) || parseFloat(answers.monthlyIncome || 0);
  const expenses =
    parseFloat(j.expenses || 0) || parseFloat(answers.monthlyExpenses || 0);
  const affordability = income > 0 ? calcAffordability(income, expenses) : null;
  const guidance = generateGuidance(j);
  return {
    intentScore,
    behaviorScore,
    timingScore,
    lq,
    intentLabel,
    affordability,
    guidance,
  };
}

export function useJourneyEngine() {
  const [journey, setJourney] = useState(null);
  const [user, setUser] = useState(null);
  const [scores, setScores] = useState({
    intentScore: 0,
    behaviorScore: 0,
    timingScore: 0,
    lq: 0,
    intentLabel: "COLD",
  });
  const [guidance, setGuidance] = useState(null);
  const [affordability, setAffordability] = useState(null);
  const [loading, setLoading] = useState(true);
  const pendingRef = useRef(false);
  const sessionStartedRef = useRef(false);

  // Load from localStorage then sync from API
  useEffect(() => {
    let isMounted = true;

    const storedUser = localStorage.getItem("user");
    const cachedJourney = localStorage.getItem("journeyCache");

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {}
    }

    if (cachedJourney) {
      try {
        const j = enrichJourney(JSON.parse(cachedJourney));
        setJourney(j);
        const computed = computeClientScores(j);
        setScores(computed);
        setGuidance(computed.guidance);
        setAffordability(computed.affordability);
      } catch {}
    }

    setLoading(false);

    // Background API sync
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        fetch(`/api/journey?email=${encodeURIComponent(u.email)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (!isMounted || !d?.journey) return;
            const j = enrichJourney(d.journey);
            setJourney(j);
            const computed = computeClientScores(j);
            setScores(computed);
            setGuidance(computed.guidance);
            setAffordability(computed.affordability);
            localStorage.setItem("journeyCache", JSON.stringify(d.journey));
          })
          .catch(() => {});
      } catch {}
    }

    return () => {
      isMounted = false;
    };
  }, []);

  // Track a session start once per page load
  useEffect(() => {
    if (user && journey && !sessionStartedRef.current) {
      sessionStartedRef.current = true;
      trackAction("session_start", {});
    }
  }, [user, journey]);

  // Listen for journey cache updates from other tabs/pages
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "journeyCache" && e.newValue) {
        try {
          const j = enrichJourney(JSON.parse(e.newValue));
          setJourney(j);
          const computed = computeClientScores(j);
          setScores(computed);
          setGuidance(computed.guidance);
          setAffordability(computed.affordability);
        } catch {}
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  /**
   * Track an action — updates client state instantly, posts to server in background
   */
  const trackAction = useCallback(
    async (action, metadata = {}) => {
      if (!user?.email || pendingRef.current) return;

      // Optimistic client-side update
      setJourney((prev) => {
        if (!prev) return prev;
        const now = new Date().toISOString();
        const actions = [
          ...(prev.actions_taken || []),
          { type: action, ts: now, meta: metadata },
        ];

        let updated = { ...prev, actions_taken: actions };

        switch (action) {
          case "calculator_used":
            updated.calculator_used = true;
            if (metadata.income) updated.income = parseFloat(metadata.income);
            if (metadata.expenses)
              updated.expenses = parseFloat(metadata.expenses);
            if (metadata.budgetMax)
              updated.budget_max = parseFloat(metadata.budgetMax);
            if (metadata.maxAffordablePrice)
              updated.max_affordable_price = parseFloat(
                metadata.maxAffordablePrice,
              );
            break;
          case "module_viewed":
            if (
              metadata.moduleId &&
              !prev.modules_viewed.includes(metadata.moduleId)
            ) {
              updated.modules_viewed = [
                ...prev.modules_viewed,
                metadata.moduleId,
              ];
            }
            break;
          case "property_viewed":
            if (metadata.propertyId) {
              const pid = String(metadata.propertyId);
              if (!prev.properties_viewed.includes(pid)) {
                updated.properties_viewed = [...prev.properties_viewed, pid];
              }
            }
            break;
          case "agent_contacted":
            updated.agent_contacted = true;
            updated.stage = "active";
            break;
        }

        // Recompute scores immediately
        const computed = computeClientScores(updated);
        setScores(computed);
        setGuidance(computed.guidance);
        setAffordability(computed.affordability);
        localStorage.setItem("journeyCache", JSON.stringify(updated));
        return updated;
      });

      // Persist to server in background
      try {
        const res = await fetch("/api/journey/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: user.email, action, metadata }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.journey) {
            const j = enrichJourney(data.journey);
            setJourney(j);
            setScores(data.scores || computeClientScores(j));
            setGuidance(data.guidance || generateGuidance(j));
            localStorage.setItem("journeyCache", JSON.stringify(data.journey));
          }
        }
      } catch {
        // Server error — client-side state already updated, no problem
      }
    },
    [user],
  );

  /**
   * Score a listing against the current journey (client-side, instant)
   */
  const scoreProperty = useCallback(
    (listing) => {
      if (!journey) return { pms: 0, pmsLabel: null, isAffordable: null };
      const pms = calcPropertyMatchScore(listing, journey);
      const pmsLabel = getPmsLabel(pms);
      const maxPrice = parseFloat(journey.max_affordable_price) || 0;
      const price = parseFloat(listing.price) || 0;
      const isAffordable = maxPrice === 0 || price <= maxPrice;
      return { pms, pmsLabel, isAffordable };
    },
    [journey],
  );

  /**
   * Check if a smart lead should be triggered for a listing
   */
  const checkSmartLead = useCallback(
    (listing) => {
      if (!journey || !user) return { shouldTrigger: false };
      const { pms } = scoreProperty(listing);
      const maxPrice = parseFloat(journey.max_affordable_price) || 0;
      const price = parseFloat(listing.price) || 0;
      const isAffordable = maxPrice === 0 || price <= maxPrice;
      const lq = scores.lq;
      const result = shouldTriggerSmartLead(lq, pms, isAffordable, journey);
      return {
        ...result,
        shouldTrigger: result.trigger,
        lq,
        pms,
        isAffordable,
      };
    },
    [journey, user, scores, scoreProperty],
  );

  /**
   * Fire a smart lead creation request
   */
  const triggerSmartLead = useCallback(
    async (listingId) => {
      if (!user?.email) return { created: false };
      try {
        const res = await fetch("/api/leads/smart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: user.email, listingId }),
        });
        return await res.json();
      } catch {
        return { created: false, reason: "Network error" };
      }
    },
    [user],
  );

  return {
    journey,
    user,
    scores,
    guidance,
    affordability,
    loading,
    trackAction,
    scoreProperty,
    checkSmartLead,
    triggerSmartLead,
  };
}
