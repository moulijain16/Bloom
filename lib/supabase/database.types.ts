export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type ProfileRow = {
  id: string;
  full_name: string;
  email: string;
  role: "customer" | "admin";
  created_at: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  alt_mobile: string | null;
  address: string | null;
  city: string | null;
  postal_code: string | null;
  country: string | null;
  state: string | null;
};

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  price: number;
  category: string;
  description: string;
  sizes: string[];
  colors: Json;
  color_images: Json;
  color_hex: Json;
  image: string | null;
  stock: number;
  is_new: boolean;
  created_at: string;
};

export type OrderStatus =
  | "placed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type RefundStatus = "none" | "initiated" | "refunded";
export type ReturnRequestType = "return" | "exchange";
export type ReturnStatus =
  | "requested"
  | "approved"
  | "picked_up"
  | "received"
  | "refunded"
  | "new_item_shipped"
  | "completed";

type OrderRow = {
  id: string;
  order_number: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  address_line: string;
  city: string;
  state: string;
  pin_code: string;
  country: string;
  payment_method: "cod" | "razorpay";
  payment_status: PaymentStatus;
  refund_status: RefundStatus;
  cancellation_reason: string | null;
  delivered_at: string | null;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
};

type OrderItemRow = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_slug: string;
  product_name: string;
  image: string | null;
  size: string;
  color: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

type ReturnRequestRow = {
  id: string;
  order_id: string;
  order_item_id: string;
  type: ReturnRequestType;
  reason: string;
  details: string;
  new_size: string | null;
  new_color: string | null;
  upi_id: string | null;
  status: ReturnStatus;
  created_at: string;
};

type ReviewRow = {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  reviewer_name: string;
  photo_paths: string[];
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Omit<ProfileRow, "created_at"> & { created_at?: string };
        Update: Partial<ProfileRow>;
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: Omit<ProductRow, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<ProductRow>;
        Relationships: [];
      };
      orders: {
        Row: OrderRow;
        Insert: Omit<
          OrderRow,
          | "id"
          | "created_at"
          | "updated_at"
          | "delivered_at"
          | "refund_status"
          | "cancellation_reason"
        > & {
          id?: string;
          created_at?: string;
          updated_at?: string;
          delivered_at?: string | null;
          refund_status?: RefundStatus;
          cancellation_reason?: string | null;
        };
        Update: Partial<OrderRow>;
        Relationships: [];
      };
      order_items: {
        Row: OrderItemRow;
        Insert: Omit<OrderItemRow, "id"> & { id?: string };
        Update: Partial<OrderItemRow>;
        Relationships: [];
      };
      return_requests: {
        Row: ReturnRequestRow;
        Insert: Omit<ReturnRequestRow, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<ReturnRequestRow>;
        Relationships: [];
      };
      reviews: {
        Row: ReviewRow;
        Insert: Omit<ReviewRow, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<ReviewRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      next_order_number: {
        Args: Record<never, never>;
        Returns: string;
      };
      advance_return_request: {
        Args: {
          p_request_id: string;
          p_next_status: string;
          p_actor: string;
        };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type ProductRecord = ProductRow;
export type OrderRecord = OrderRow;
export type OrderItemRecord = OrderItemRow;
export type ReturnRequestRecord = ReturnRequestRow;
export type ReviewRecord = ReviewRow;
