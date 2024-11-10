export interface Method {
  group: string;
  code: string;
  name: string;
  type: string;
  fee_merchant: Fee;
  fee_customer: Fee;
  total_fee: TotalFee;
  minimum_fee: null;
  maximum_fee: null;
  minimum_amount: number;
  maximum_amount: number;
  icon_url: string;
  active: boolean;
}

export interface Fee {
  flat: number;
  percent: number;
}

export interface TotalFee {
  flat: number;
  percent: string;
}

export interface Pack {
  id: number | string;
  date_updated: null;
  name: string;
  feature: string[];
  price: number;
}

export interface TUser {
  id: string;
  uid: string;
  fullName: string;
  phoneNumber: string;
  username: string;
  balance: number;
  createdAt: Date;
  updatedAt: Date;
  address: Address;
  checkouts: Checkout[];
}

export interface Address {
  id: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Checkout {
  id: string;
  type: String;
  reference: null | string;
  userId: string;
  status: String;
  createdAt: Date;
  updatedAt: Date;
  paymentMethod: String;
  tax: number;
  rentDuration: number;
  balance: null;
}
