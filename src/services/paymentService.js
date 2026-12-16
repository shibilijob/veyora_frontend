export const PAYMENT_METHODS = [
  {
    id: "COD",
    label: "Cash on Delivery",
    description: "Pay at your doorstep when your order arrives.",
    available: true,
  },
];

export function getAvailablePaymentMethods() {
  return PAYMENT_METHODS;
}
