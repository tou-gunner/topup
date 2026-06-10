import type { TopUpProvider } from "../types";

// Codashop provider will be implemented in Phase 7
export const codashop: TopUpProvider = {
  async validatePlayer(_playerId: string, _serverId?: string) {
    throw new Error("Codashop provider not yet implemented");
  },

  async executeTopUp(_productId: string, _playerId: string, _serverId?: string) {
    throw new Error("Codashop provider not yet implemented");
  },
};
