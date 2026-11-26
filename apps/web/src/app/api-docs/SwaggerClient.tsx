"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import "swagger-ui-react/swagger-ui.css";

const SwaggerUI = dynamic(() => import("swagger-ui-react"), {
  ssr: false,
  loading: () => (
    <div className="p-8 text-sm text-slate-600">
      Loading Jatayu API Explorer...
    </div>
  ),
});

export function SwaggerClient() {
  const tokenCacheRef = useRef<{ token: string; expiresAt: number } | null>(
    null
  );

  useEffect(() => {
    const origError = console.error;
    console.error = (...args: unknown[]) => {
      const first = typeof args[0] === "string" ? args[0] : "";
      if (first.includes("UNSAFE_componentWillReceiveProps")) {
        return;
      }
      origError(...args);
    };
    return () => {
      console.error = origError;
    };
  }, []);

  const attachClientToken = async (req: {
    url?: string;
    headers?: Record<string, string>;
  }) => {
    if (req.url && req.url.includes("/api/") && !req.url.includes("/api/auth/token")) {
      const cached = tokenCacheRef.current;
      let token =
        cached && Date.now() < cached.expiresAt - 30_000 ? cached.token : null;

      if (!token) {
        try {
          const res = await fetch("/api/auth/token");
          if (res.ok) {
            const data = (await res.json()) as {
              token?: string;
              expiresAt?: number;
            };
            if (data.token && data.expiresAt) {
              tokenCacheRef.current = {
                token: data.token,
                expiresAt: data.expiresAt,
              };
              token = data.token;
            }
          }
        } catch {
          // Ignore token fetch errors
        }
      }

      if (token) {
        req.headers = {
          ...(req.headers || {}),
          "x-jatayu-client-token": token,
        };
      }
    }
    return req;
  };

  return (
    <div className="min-h-screen bg-white">
      <SwaggerUI
        url="/api/openapi.json"
        requestInterceptor={attachClientToken}
      />
    </div>
  );
}
