"use client";

import { useState, useEffect, useCallback } from "react";
import type { CommunityDigestResponse, SmogReport } from "@jatayu/types";
import {
  fetchCommunityDigest,
  submitSmogReport,
  type CommunityApiResponse,
} from "@/services/apiClient";

const COMMUNITY_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const communityMemoryCache = new Map<
  string,
  { cachedAt: number; data: CommunityApiResponse }
>();

export function clearCommunityCache(): void {
  communityMemoryCache.clear();
}

export function useCommunityWatch(city: string) {
  const [reports, setReports] = useState<SmogReport[]>([]);
  const [digest, setDigest] = useState<CommunityDigestResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<"municipal" | "rwa" | null>(null);

  const copyText = (text: string, key: "municipal" | "rwa") => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const loadCommunity = useCallback(
    async (force = false) => {
      const cacheKey = city.toLowerCase();
      if (!force) {
        const cached = communityMemoryCache.get(cacheKey);
        if (cached && Date.now() - cached.cachedAt < COMMUNITY_CACHE_TTL_MS) {
          setReports(cached.data.reports || []);
          setDigest(cached.data);
          return;
        }
      }

      try {
        const data = await fetchCommunityDigest(city);
        communityMemoryCache.set(cacheKey, { cachedAt: Date.now(), data });
        setReports(data.reports || []);
        setDigest(data);
      } catch {
        // Non-fatal: keep existing feed if transient network issue occurs
      }
    },
    [city]
  );

  useEffect(() => {
    loadCommunity(false);
  }, [loadCommunity]);

  const submitReport = async (
    neighborhood: string,
    category: SmogReport["category"],
    description: string
  ) => {
    if (!description.trim()) return false;
    setSubmitting(true);
    try {
      const data = await submitSmogReport({
        city,
        neighborhood,
        category,
        description,
      });
      communityMemoryCache.set(city.toLowerCase(), {
        cachedAt: Date.now(),
        data,
      });
      setReports(data.reports || []);
      setDigest(data);
      return true;
    } catch {
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    reports,
    digest,
    submitting,
    submitReport,
    reload: () => loadCommunity(true),
    copiedKey,
    copyText,
  };
}
