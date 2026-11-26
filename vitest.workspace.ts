import { defineWorkspace } from "vitest/config";

export default defineWorkspace([
  "packages/types",
  "packages/physics",
  "packages/ai",
  "apps/web",
]);
