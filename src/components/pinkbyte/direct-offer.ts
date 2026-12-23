export const DIRECT_OFFER = {
  priceFrom: 20_000,
  workingDaysFrom: 5,
  adjustmentDays: 14,
  monthlyFrom: 20_000,
  auditFrom: 10_000,
} as const;

const rubles = new Intl.NumberFormat("ru-RU");
export const formatRubles = (amount: number) => rubles.format(amount).replace(/\s/g, " ") + " ₽";
export const DIRECT_TERM = `От ${DIRECT_OFFER.workingDaysFrom} рабочих дней`;
