"use server";

export interface CheckoutData {
  transaction: Transaction;
  checkout: Checkout;
}

export interface Checkout {
  id: string;
  type: string;
  reference: string;
  userId: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  paymentMethod: string;
  tax: number;
  rentDuration: number;
  balance: null;
}

export interface Transaction {
  reference: string;
  merchant_ref: string;
  payment_selection_type: string;
  payment_method: string;
  payment_name: string;
  customer_name: string;
  customer_email: string;
  customer_phone: null;
  callback_url: string;
  return_url: string;
  amount: number;
  fee_merchant: number;
  fee_customer: number;
  total_fee: number;
  amount_received: number;
  pay_code: null;
  pay_url: null;
  checkout_url: string;
  status: string;
  paid_at: null;
  expired_time: number;
  order_items: OrderItem[];
  instructions: Instruction[];
  qr_string: string;
  qr_url: string;
}

export interface Instruction {
  title: string;
  steps: string[];
}

export interface OrderItem {
  sku: null;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
  product_url: null;
  image_url: null;
}

export async function getCheckout(
  id: string,
  token: string,
): Promise<CheckoutData> {
  const res = await fetch(process.env.BASE_API_URL + "/checkout/" + id, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": process.env.API_KEY!,
      Authorization: token,
    },
  });

  const result = await res.json();

  return result.data;
}
