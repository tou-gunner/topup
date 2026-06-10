export type PaymentSlipStatus = "PENDING" | "APPROVED" | "REJECTED";

export type PaymentSlip = {
  id: string;
  orderId: string;
  imageUrl: string;
  bankRef: string | null;
  submittedAt: Date;
  status: PaymentSlipStatus;
  reviewedAt: Date | null;
};
