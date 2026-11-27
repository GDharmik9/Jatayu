export const jatayuOpenApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Jatayu Atmospheric Intelligence API",
    version: "1.0.0",
    description:
      "GenAI & Meteorological Physics API powering Jatayu ('Atmospheric Intelligence for Families').",
  },
  servers: [
    { url: "/", description: "Current Origin (Next.js)" },
    { url: "http://localhost:8080", description: "FastAPI Physics Engine (apps/api)" },
  ],
  components: {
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
          floorLevel: {
            type: "string",
            enum: ["Ground–5th", "6th–15th", "16th+"],
            example: "Ground–5th",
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
  paths: {
    "/api/auth/token": {
      get: {
        tags: ["Auth"],
        summary: "Issue short-lived browser session token (15m HMAC-SHA256)",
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
        },
      },
    },
    "/api/telemetry/evaluate-inversion": {
      post: {
        tags: ["FastAPI Atmospheric Engine"],
        summary: "Evaluate VC, dispersion class, fumigation/fog/dust locks, and dilution potential",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "hour_of_day",
                  "month",
                  "ambient_pm25",
                  "pblh_meters",
                  "wind_speed_mps",
                  "solar_radiation_w_m2",
                ],
                properties: {
                  hour_of_day: { type: "number", example: 8.5 },
                  month: { type: "integer", example: 12 },
                  ambient_pm25: { type: "number", example: 210 },
                  ambient_pm10: { type: "number", example: 320 },
                  pblh_meters: { type: "number", example: 220 },
                  wind_speed_mps: { type: "number", example: 2.0 },
                  solar_radiation_w_m2: { type: "number", example: 180 },
                  relative_humidity_pct: { type: "number", example: 65 },
                  visibility_meters: { type: "number", example: 1200 },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "VentilationWindowResponse JSON" },
        },
      },
    },
    "/api/telemetry/safe-window-forecast": {
      get: {
        tags: ["FastAPI Atmospheric Engine"],
        summary: "Generate 24-hour diurnal dispersion & safe ventilation forecast",
        parameters: [
          { name: "month", in: "query", schema: { type: "integer", example: 12 } },
          { name: "ambient_pm25", in: "query", schema: { type: "number", example: 210 } },
        ],
        responses: {
          "200": { description: "HourlyDispersionForecast JSON" },
        },
      },
    },
    "/api/telemetry/live-coords": {
      get: {
        tags: ["FastAPI Atmospheric Engine"],
        summary: "Fetch nearest WAQI station & Open-Meteo BLH/wind for exact coordinates",
        parameters: [
          { name: "latitude", in: "query", required: true, schema: { type: "number", example: 28.6139 } },
          { name: "longitude", in: "query", required: true, schema: { type: "number", example: 77.209 } },
        ],
        responses: {
          "200": { description: "Live/stale-checked coordinate telemetry" },
        },
      },
    },
    "/api/indoor/kitchen-risk-assessment": {
      post: {
        tags: ["FastAPI Indoor & Kitchen Shield"],
        summary: "Evaluate cooking PM2.5/NO2 reductions and 19-day carbon filter saturation",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  cooktop: { type: "string", enum: ["GAS", "INDUCTION"], example: "GAS" },
                  hood_type: {
                    type: "string",
                    enum: ["DUCTED_EXTERNAL", "RECIRCULATING_CARBON", "WALL_EXHAUST", "NONE"],
                    example: "RECIRCULATING_CARBON",
                  },
                  filter_days: { type: "integer", example: 20 },
                  has_asthma: { type: "boolean", example: true },
                  has_infants: { type: "boolean", example: false },
                  habits: { type: "array", items: { type: "string" }, example: ["rear_burner", "bedroom_doors_closed"] },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "KitchenRiskResponse JSON" },
        },
      },
    },
    "/api/indoor/cadr-calculate": {
      post: {
        tags: ["FastAPI Indoor & Kitchen Shield"],
        summary: "Compute required CADR (CFM) and Corsi-Rosenthal cube count",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["length_ft", "width_ft"],
                properties: {
                  length_ft: { type: "number", example: 20 },
                  width_ft: { type: "number", example: 10 },
                  height_ft: { type: "number", example: 10 },
                  target_ach: { type: "integer", example: 5 },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "CadrCalculateResponse JSON" },
        },
      },
    },
    "/api/indoor/vision-audit": {
      post: {
        tags: ["FastAPI Indoor & Kitchen Shield"],
        summary: "Inspect uploaded window/door/floor image for infiltration leaks",
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["file"],
                properties: {
                  file: { type: "string", format: "binary" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "VisionAuditResponse JSON" },
        },
      },
    },
    "/api/health/calculate-dose": {
      post: {
        tags: ["FastAPI Health & Exposure"],
        summary: "Compute microenvironmental PM2.5 dose, 2.2x pediatric scaling & cigarette equivalence",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["environments"],
                properties: {
                  has_toddler_or_infant: { type: "boolean", example: true },
                  has_senior: { type: "boolean", example: false },
                  has_asthma_or_copd: { type: "boolean", example: true },
                  has_gas_stove: { type: "boolean", example: true },
                  environments: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string", example: "Bedroom" },
                        hours: { type: "number", example: 8 },
                        estimated_pm25: { type: "number", example: 157 },
                        intensity: {
                          type: "string",
                          enum: ["SLEEP", "SEDENTARY_INDOOR", "ACTIVE_TRANSIT", "VIGOROUS_OUTDOOR"],
                          example: "SLEEP",
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "LungLoadResponse JSON" },
        },
      },
    },
    "/api/transport/simulate-trip": {
      post: {
        tags: ["FastAPI Transport LCA"],
        summary: "Simulate personal PM2.5 dose avoided and community CO2/NOx savings",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["distance_km"],
                properties: {
                  distance_km: { type: "number", example: 14 },
                  current_mode: { type: "string", enum: ["SOLO_CAR", "CAB", "TWO_WHEELER", "METRO", "ELECTRIC_BUS"], example: "SOLO_CAR" },
                  target_mode: { type: "string", enum: ["SOLO_CAR", "CAB", "TWO_WHEELER", "METRO", "ELECTRIC_BUS"], example: "METRO" },
                  ambient_pm25_ug_m3: { type: "number", example: 220 },
                  car_hvac_recirculation_on: { type: "boolean", example: true },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "CommuteSimulationResponse JSON" },
        },
      },
    },
    "/api/community/draft-complaint": {
      post: {
        tags: ["FastAPI Community Watch"],
        summary: "Generate EN (CAQM GRAP / Sec 133 CrPC), HI, and Hinglish complaint drafts",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["timestamp", "locality", "landmark", "current_aqi", "current_pblh_meters", "current_wind_speed_mps", "current_vc"],
                properties: {
                  latitude: { type: "number", example: 28.6139 },
                  longitude: { type: "number", example: 77.209 },
                  timestamp: { type: "string", example: "2026-11-27T07:45:00Z" },
                  locality: { type: "string", example: "Rohini Sector 13" },
                  landmark: { type: "string", example: "Park Gate 2" },
                  waste_type: { type: "string", enum: ["MUNICIPAL_GARBAGE", "DRY_LEAVES_BIOMASS", "PLASTIC_INDUSTRIAL", "CONSTRUCTION_DUST"], example: "DRY_LEAVES_BIOMASS" },
                  current_aqi: { type: "integer", example: 365 },
                  current_pblh_meters: { type: "number", example: 140 },
                  current_wind_speed_mps: { type: "number", example: 1.4 },
                  current_vc: { type: "number", example: 196 },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "ComplaintDraftResponse JSON" },
        },
      },
    },
  },
} as const;
