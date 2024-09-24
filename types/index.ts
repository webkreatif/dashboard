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
  id: number;
  date_updated: null;
  name: string;
  feature: string[];
  price: number;
}
