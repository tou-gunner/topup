export const SITE_NAME = "ເຕີມຖືກ";
export const SITE_DESCRIPTION = "ເຕີມເງິນເກມທັນທີ Free Fire, PUBG, Mobile Legends ແລະ ອື່ນໆ";

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: "ລໍຖ້າການຊຳລະ",
  PAYMENT_UPLOADED: "ອັບໂຫລດສະລິບແລ້ວ",
  PAYMENT_APPROVED: "ອະນຸມັດການຊຳລະແລ້ວ",
  PAYMENT_REJECTED: "ປະຕິເສດການຊຳລະ",
  PROCESSING: "ກຳລັງດຳເນີນການ",
  COMPLETED: "ສຳເລັດ",
  FAILED: "ລົ້ມເຫລວ",
};

export const NAV_ITEMS = [
  { label: "ໜ້າຫຼັກ", href: "/" },
  { label: "ຕິດຕາມອໍເດີ", href: "/track" },
] as const;
