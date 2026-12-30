/** Prices in rupees. One payment opens every design, for life. */
export const PRICES = { lifetime: 59 } as const;
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
