export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAYMENT_UPLOADED"
  | "PAYMENT_APPROVED"
  | "PAYMENT_REJECTED"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED";

export type Order = {
  id: string;
  orderNumber: string;
  gameId: string;
  productId: string;
  playerId: string;
  serverId: string | null;
  playerName: string | null;
  amount: number;
  status: OrderStatus;
  rejectReason: string | null;
  createdAt: Date;
  updatedAt: Date;
};
