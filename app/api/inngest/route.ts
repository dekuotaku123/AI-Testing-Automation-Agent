import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest/client";
import { runTestAgent } from "@/lib/inngest/functions";

// Agent steps call Claude and GitHub; give them room on serverless hosts.
export const maxDuration = 300;

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [runTestAgent],
});
