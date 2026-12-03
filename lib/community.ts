// Shared, non-secret participation prompt definitions.
export const prompts = [
  { id: "pride", label: "What makes you proud to call Grand Falls-Windsor home?" },
  { id: "aspiration", label: "What would you love to see our town become?" },
  { id: "need", label: "What would improve everyday life for you or your household?" },
  { id: "capability", label: "What knowledge, skills or resources could you contribute?" },
  { id: "question", label: "What would you like to understand better about our town?" }
] as const;
export const statusLabels: Record<string,string> = {
  received: "Received — awaiting review",
  reviewed: "Reviewed — being considered",
  included: "Included in the community synthesis",
  not_included: "Reviewed — not included"
};
export const validReceipt = (value: unknown): value is string => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
