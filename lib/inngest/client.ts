import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: "ai-testing-automation-agent",
  eventKey: process.env.INNGEST_EVENT_KEY,
});
