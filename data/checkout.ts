export interface CheckoutProfile {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface BuyNowSelection {
  slug: string;
  size: string;
  color: string;
}
