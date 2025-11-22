export interface SimulationState {
  modelSize: number; // in Billions (B)
  trainingTokens: number; // in Billions (B)
  computeBudget: number; // in PetaFLOPs (approx)
  loss: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export enum Page {
  LEARN = 'LEARN',
  SIMULATOR = 'SIMULATOR',
}

// Chinchilla Paper Constants (Approximated for simulation)
export const A = 406.4;
export const B = 410.7;
export const E = 1.69;
export const ALPHA = 0.34;
export const BETA = 0.28;

// Visualization Data Types
export interface DataPoint {
  name: string;
  value: number;
  tokens?: number;
  params?: number;
  loss?: number;
  label?: string;
}