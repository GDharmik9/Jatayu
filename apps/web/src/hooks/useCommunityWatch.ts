"use client";

import { useState, useEffect, useCallback } from "react";
import type { CommunityDigestResponse, SmogReport } from "@jatayu/types";
import { fetchCommunityDigest, submitSmogReport } from "@/services/apiClient";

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

  const loadCommunity = useCallback(async () => {
    try {
      const data = await fetchCommunityDigest(city);
      setReports(data.reports || []);
      setDigest(data);
    } catch {
      // Non-fatal: keep existing feed if transient network issue occurs
    }
  }, [city]);

  useEffect(() => {
    loadCommunity();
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
    reload: loadCommunity,
    copiedKey,
    copyText,
  };
}
