/** Credits charged for one test-generation run. */
export const CREDITS_PER_RUN = 100;

/** Currency every pack is sold in, through Razorpay. */
export const CURRENCY = "INR";

/** Credit packs sold through Razorpay Checkout. Amounts are in paise (₹1 = 100 paise). */
export const CREDIT_PACKS = [
  { id: "starter", name: "Starter", credits: 1000, amount: 79_900, blurb: "10 test runs" },
  { id: "pro", name: "Pro", credits: 5000, amount: 2_99_900, blurb: "50 test runs", popular: true },
  { id: "team", name: "Team", credits: 15000, amount: 7_99_900, blurb: "150 test runs" },
] as const;

export type CreditPackId = (typeof CREDIT_PACKS)[number]["id"];

export function findPack(id: string) {
  return CREDIT_PACKS.find((p) => p.id === id);
}

/** Formats an amount in paise as rupees, e.g. 299900 -> "₹2,999". */
export function formatPrice(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: CURRENCY,
    // Whole rupees print without ".00"; min must be set too or Intl throws when max < the currency default of 2.
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(paise / 100);
}
