import { A, B, E, ALPHA, BETA } from './types';

/**
 * Calculates the loss based on the Chinchilla scaling law formula.
 * L(N, D) = E + A/N^alpha + B/D^beta
 * 
 * @param N Model parameters in Billions
 * @param D Training tokens in Billions
 */
export const calculateLoss = (N: number, D: number): number => {
  // Convert billions to raw units relative to the paper's constants scaling
  // The constants A and B in the paper are fitted for N and D. 
  // For the simulation visual to look nice with simple numbers (1-100), we adjust slightly or assume input is scaled.
  // Here we treat inputs as "Units" where 1 Unit approx 1 Billion for simplicity in game logic,
  // but strictly following formula structure.
  
  // Using the exact paper formula often results in very small loss diffs for a game,
  // so we apply a slight scalar for the game UI feedback loop if needed.
  // Theoretical Loss:
  const term1 = A / Math.pow(N, ALPHA);
  const term2 = B / Math.pow(D, BETA);
  return E + term1 + term2;
};

/**
 * Calculates FLOPs estimation.
 * Approximation: 6 * N * D
 * @param N Model parameters in Billions
 * @param D Training tokens in Billions
 * @returns FLOPs in "Units" (1 Unit = 10^18 FLOPs approx if N,D are Billions)
 */
export const calculateFLOPs = (N: number, D: number): number => {
  return 6 * N * D;
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(num);
};