import { notFound } from "next/navigation";
import { SwaggerClient } from "./SwaggerClient";

export const dynamic = "force-dynamic";

export default function ApiDocsPage() {
  if (process.env.ENABLE_SWAGGER_UI === "false") {
    notFound();
  }
  return <SwaggerClient />;
}
