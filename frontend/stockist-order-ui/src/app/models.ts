export interface LookupItem { id: number; name: string; rate?: number | null; }
export interface OrderLineRequest { productId: number; quantity: number; }
export interface OrderLineResponse {
  orderDetailId: number; productId: number; productName: string;
  quantity: number; rate: number; amount: number;
}
export interface OrderResponse {
  orderId: number; orderNumber: string; orderDate: string;
  stockistId: number; stockistName: string; totalAmount: number;
  remarks?: string | null; items: OrderLineResponse[];
}
export interface SaveOrderRequest {
  stockistId: number; orderDate: string; remarks?: string | null;
  items: OrderLineRequest[];
}
export interface LoginResponse { token: string; username: string; expiresAt: string; }
