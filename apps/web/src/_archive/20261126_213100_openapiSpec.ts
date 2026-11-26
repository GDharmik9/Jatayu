/**
 * @deprecated Superseded on 2026-11-26 (Swagger UI auth hidden per user request).
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
export const jatayuOpenApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Jatayu Atmospheric Intelligence API",
    version: "1.0.0",
    description:
      "Hardened GenAI & Meteorological Physics API powering Jatayu ('Atmospheric Intelligence for Families'). Authorize using an API key (x-api-key or Bearer) or short-lived browser session token.",
  },
  servers: [{ url: "/", description: "Current Origin" }],
  components: {
    securitySchemes: {
      ApiKeyAuth: {
        type: "apiKey",
        in: "header",
        name: "x-api-key",
        description: "Secret API key matching JATAYU_API_KEY",
      },
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        description: "Bearer token matching JATAYU_API_KEY",
      },
    },
    schemas: {
      HouseholdProfile: {
        type: "object",
        required: [
          "members",
          "sensitivities",
          "dwellingType",
          "purifiersOwned",
          "cookingFuel",
          "ventilationSetup",
          "primaryCommute",
          "commuteDistanceKm",
          "budgetTier",
        ],
        properties: {
          members: {
            type: "object",
            properties: {
              adults: { type: "integer", example: 2 },
              children: { type: "integer", example: 1 },
              seniors: { type: "integer", example: 1 },
              pregnant: { type: "integer", example: 0 },
            },
          },
          sensitivities: {
            type: "array",
            items: {
              type: "string",
              enum: [
                "Asthma",
                "COPD / Bronchitis",
                "Allergic Rhinitis",
                "Heart Condition",
                "Diabetes / Metabolic",
              ],
            },
            example: ["Asthma"],
          },
          dwellingType: {
            type: "string",
            example: "Apartment (Main Road Facing)",
          },
          purifiersOwned: { type: "integer", example: 0 },
          cookingFuel: { type: "string", example: "LPG / Piped Gas" },
          ventilationSetup: { type: "string", example: "Window Exhaust Only" },
          primaryCommute: { type: "string", example: "Solo Car" },
          commuteDistanceKm: { type: "number", example: 14 },
          budgetTier: { type: "string", example: "Zero-Cost / DIY Only" },
        },
      },
    },
  },
  security: [{ ApiKeyAuth: [] }, { BearerAuth: [] }],
  paths: {
    "/api/auth/token": {
      get: {
        tags: ["Auth"],
        summary: "Issue short-lived browser session token (15m HMAC-SHA256)",
        security: [],
        responses: {
          "200": {
            description: "Token issued",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    token: { type: "string" },
                    expiresAt: { type: "number" },
                  },
                },
              },
            },
          },
          "403": { description: "Origin or Referer not allowed" },
        },
      },
    },
    "/api/plan": {
      post: {
        tags: ["Core Plan"],
        summary: "Generate live telemetry, baseline metrics & personalized daily plan",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["city", "profile"],
                properties: {
                  city: { type: "string", example: "New Delhi" },
                  lat: { type: "number", example: 28.6139 },
                  lon: { type: "number", example: 77.209 },
                  preferredLanguage: {
                    type: "string",
                    enum: ["en", "hi", "hi-Latn"],
                    example: "en",
                  },
                  profile: { $ref: "#/components/schemas/HouseholdProfile" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Telemetry, baseline metrics, and AI plan" },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden Origin" },
          "429": { description: "Rate limit exceeded (20 req / 60s)" },
        },
      },
    },
    "/api/audit": {
      post: {
        tags: ["Vision IAQ"],
        summary: "Multimodal room, window, or kitchen IAQ audit",
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["image"],
                properties: {
                  image: { type: "string", format: "binary" },
                  roomNote: { type: "string", example: "Kids bedroom window" },
                  telemetry: { type: "string", example: "{}" },
                  profile: { type: "string", example: "{}" },
                  preferredLanguage: {
                    type: "string",
                    enum: ["en", "hi", "hi-Latn"],
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "RoomAuditResponse JSON" },
          "400": { description: "No image uploaded" },
          "401": { description: "Unauthorized" },
          "413": { description: "Payload Too Large (> 5MB)" },
          "429": { description: "Rate limit exceeded (6 req / 60s)" },
        },
      },
    },
    "/api/simulate": {
      post: {
        tags: ["What-If Simulator"],
        summary: "Compare Option A vs Option B exposure & emissions",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["message", "telemetry", "profile"],
                properties: {
                  message: {
                    type: "string",
                    example: "Compare driving 14 km vs Metro today",
                  },
                  telemetry: { type: "object" },
                  profile: { $ref: "#/components/schemas/HouseholdProfile" },
                  preferredLanguage: {
                    type: "string",
                    enum: ["en", "hi", "hi-Latn"],
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "WhatIfSimulationResponse JSON" },
          "401": { description: "Unauthorized" },
          "429": { description: "Rate limit exceeded" },
        },
      },
    },
    "/api/community": {
      get: {
        tags: ["Community Smog Watch"],
        summary: "Fetch city smog reports and AI civic digest",
        parameters: [
          {
            name: "city",
            in: "query",
            required: false,
            schema: { type: "string", example: "New Delhi" },
          },
        ],
        responses: {
          "200": { description: "Reports list + CommunityDigestResponse" },
          "401": { description: "Unauthorized" },
        },
      },
      post: {
        tags: ["Community Smog Watch"],
        summary: "Log a new neighborhood smog report",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["city", "neighborhood", "category", "description"],
                properties: {
                  city: { type: "string", example: "New Delhi" },
                  neighborhood: { type: "string", example: "Sector 18" },
                  category: {
                    type: "string",
                    enum: [
                      "GARBAGE_BURNING",
                      "CONSTRUCTION_DUST",
                      "TRAFFIC_IDLING",
                      "INDUSTRIAL_SMOKE",
                    ],
                  },
                  description: {
                    type: "string",
                    example: "Dry leaves burning near park gate",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Updated reports + AI digest" },
          "401": { description: "Unauthorized" },
        },
      },
    },
  },
} as const;

