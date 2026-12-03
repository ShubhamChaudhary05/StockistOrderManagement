import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LookupItem, OrderResponse, SaveOrderRequest } from '../models';

const API = 'http://localhost:5080/api';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  getOrders() { return this.http.get<OrderResponse[]>(`${API}/orders`); }
  getOrder(id: number) { return this.http.get<OrderResponse>(`${API}/orders/${id}`); }
  createOrder(data: SaveOrderRequest) { return this.http.post<OrderResponse>(`${API}/orders`, data); }
  updateOrder(id: number, data: SaveOrderRequest) { return this.http.put<OrderResponse>(`${API}/orders/${id}`, data); }
  getStockists() { return this.http.get<LookupItem[]>(`${API}/stockists`); }
  getProducts() { return this.http.get<LookupItem[]>(`${API}/products`); }
}
