/** Credits charged for one test-generation run. */
export const CREDITS_PER_RUN = 100;

/** Credit packs sold through Stripe Checkout. Amounts are in cents (USD). */
export const CREDIT_PACKS = [
  { id: "starter", name: "Starter", credits: 1000, amount: 900, blurb: "10 test runs" },
  { id: "pro", name: "Pro", credits: 5000, amount: 3900, blurb: "50 test runs", popular: true },
  { id: "team", name: "Team", credits: 15000, amount: 9900, blurb: "150 test runs" },
] as const;

export type CreditPackId = (typeof CREDIT_PACKS)[number]["id"];

export function findPack(id: string) {
  return CREDIT_PACKS.find((p) => p.id === id);
}
