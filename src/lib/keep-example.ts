/** Worked example Milan uses for a £24,000 gross annual market rent. */
export const keepExample = {
  market: 24_000,
  management: 4_320,
  voidCost: 1_333,
  referencing: 450,
  maintenance: 600,
  monthly: 1_650,
} as const;

export function agentKeep(): number {
  return keepExample.market - keepExample.management - keepExample.voidCost - keepExample.referencing - keepExample.maintenance;
}

export function fusionKeep(): number {
  return keepExample.monthly * 12;
}

export function keepDifference(): number {
  return fusionKeep() - agentKeep();
}
