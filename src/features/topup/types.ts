export type TopUpStatus = "PENDING" | "SUCCESS" | "FAILED";

export type TopUpLog = {
  id: string;
  orderId: string;
  provider: string;
  request: string;
  response: string;
  status: TopUpStatus;
  processedAt: Date;
};

export type TopUpProvider = {
  validatePlayer(playerId: string, serverId?: string): Promise<{ valid: boolean; playerName?: string }>;
  executeTopUp(productId: string, playerId: string, serverId?: string): Promise<{ success: boolean; transactionId?: string; error?: string }>;
};
