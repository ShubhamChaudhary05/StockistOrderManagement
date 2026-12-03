import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from './services/auth.service';
import { OrderService } from './services/order.service';
import { LookupItem, OrderResponse, SaveOrderRequest } from './models';

interface DraftLine { productId: number; quantity: number; }
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  template: `
  <div class="app-shell">
    <header class="topbar">
      <div><div class="brand">Stockist<span>Orders</span></div><small>Order management</small></div>
      <button class="ghost" (click)="logout()">Sign out</button>
    </header>
    <main class="container">
      <section class="page-heading">
        <div><p class="eyebrow">WORKSPACE</p><h1>{{ editingId ? 'Edit Order' : (showForm ? 'New Order' : 'Orders') }}</h1>
        <p class="muted">{{ showForm ? 'Enter stockist and product details below.' : 'View and manage stockist orders.' }}</p></div>
        <button *ngIf="!showForm" class="primary" (click)="newOrder()">＋ New Order</button>
        <button *ngIf="showForm" class="secondary" (click)="cancelForm()">Back to orders</button>
      </section>

      <div *ngIf="message" class="notice">{{ message }}</div>
      <div *ngIf="error" class="error-box">{{ error }}</div>

      <section *ngIf="!showForm" class="panel">
        <div class="panel-title"><div><h2>Order list</h2><p class="muted">{{ orders.length }} order(s) found</p></div>
          <button class="secondary small" (click)="loadOrders()">Refresh</button></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Order number</th><th>Order date</th><th>Stockist</th><th class="right">Total amount</th><th></th></tr></thead>
            <tbody>
              <tr *ngFor="let order of orders">
                <td class="strong">{{ order.orderNumber }}</td>
                <td>{{ order.orderDate | date:'dd-MM-yyyy' }}</td>
                <td>{{ order.stockistName }}</td>
                <td class="right">{{ order.totalAmount | currency:'INR':'symbol':'1.2-2' }}</td>
                <td class="right"><button class="link-btn" (click)="editOrder(order.orderId)">Edit</button></td>
              </tr>
              <tr *ngIf="orders.length === 0"><td colspan="5" class="empty">No orders yet. Click New Order to create one.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section *ngIf="showForm" class="panel form-panel">
        <div class="form-grid">
          <div><label>Order Number</label><input [value]="editingOrder?.orderNumber || 'Generated on save'" disabled></div>
          <div><label>Order Date *</label><input type="date" [(ngModel)]="orderDate" name="orderDate"></div>
          <div class="span-2"><label>Stockist *</label>
            <select [(ngModel)]="stockistId" name="stockistId"><option [ngValue]="0">Select stockist</option>
              <option *ngFor="let s of stockists" [ngValue]="s.id">{{ s.name }}</option></select>
          </div>
        </div>
        <div class="section-title"><div><h2>Product details</h2><p class="muted">Add one or more products to this order.</p></div>
          <button class="secondary small" (click)="addLine()">＋ Add Product</button></div>
        <div class="table-wrap">
          <table class="lines-table">
            <thead><tr><th>Product</th><th class="qty-col">Qty</th><th class="right">Rate</th><th class="right">Amount</th><th></th></tr></thead>
            <tbody>
              <tr *ngFor="let line of lines; let i = index">
                <td><select [(ngModel)]="line.productId" [name]="'product'+i" (ngModelChange)="onProductChange(line)">
                  <option [ngValue]="0">Select product</option>
                  <option *ngFor="let p of products" [ngValue]="p.id">{{ p.name }}</option>
                </select></td>
                <td><input class="qty-input" type="number" min="1" [(ngModel)]="line.quantity" [name]="'qty'+i"></td>
                <td class="right">{{ rateFor(line.productId) | currency:'INR':'symbol':'1.2-2' }}</td>
                <td class="right strong">{{ amountFor(line) | currency:'INR':'symbol':'1.2-2' }}</td>
                <td><button class="remove" title="Remove product" (click)="removeLine(i)" [disabled]="lines.length === 1">×</button></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="total-row"><span>Total order amount</span><strong>{{ totalAmount | currency:'INR':'symbol':'1.2-2' }}</strong></div>
        <div class="remarks"><label>Remarks</label><textarea rows="3" [(ngModel)]="remarks" name="remarks" placeholder="Enter remarks (optional)"></textarea></div>
        <div class="form-actions"><button class="secondary" (click)="cancelForm()">Cancel</button>
          <button class="primary" (click)="saveOrder()" [disabled]="saving">{{ saving ? 'Saving...' : (editingId ? 'Update Order' : 'Save Order') }}</button></div>
      </section>
    </main>
  </div>`
})
export class OrdersComponent implements OnInit {
  private api = inject(OrderService);
  private auth = inject(AuthService);
  orders: OrderResponse[] = [];
  stockists: LookupItem[] = [];
  products: LookupItem[] = [];
  showForm = false;
  editingId: number | null = null;
  editingOrder: OrderResponse | null = null;
  orderDate = new Date().toISOString().slice(0, 10);
  stockistId = 0;
  remarks = '';
  lines: DraftLine[] = [{ productId: 0, quantity: 1 }];
  saving = false;
  message = '';
  error = '';

  ngOnInit() {
    this.api.getStockists().subscribe({ next: x => this.stockists = x, error: e => this.handleError(e) });
    this.api.getProducts().subscribe({ next: x => this.products = x, error: e => this.handleError(e) });
    this.loadOrders();
  }
  get totalAmount() { return this.lines.reduce((sum, line) => sum + this.amountFor(line), 0); }
  rateFor(id: number) { return this.products.find(p => p.id === Number(id))?.rate ?? 0; }
  amountFor(line: DraftLine) { return Math.max(0, Number(line.quantity) || 0) * this.rateFor(line.productId); }
  onProductChange(line: DraftLine) { if (!line.quantity || line.quantity < 1) line.quantity = 1; }
  addLine() { this.lines.push({ productId: 0, quantity: 1 }); }
  removeLine(i: number) { if (this.lines.length > 1) this.lines.splice(i, 1); }
  loadOrders() {
    this.error = '';
    this.api.getOrders().subscribe({ next: x => this.orders = x, error: e => this.handleError(e) });
  }
  newOrder() {
    this.resetForm(); this.showForm = true; this.message = '';
  }
  editOrder(id: number) {
    this.error = ''; this.message = '';
    this.api.getOrder(id).subscribe({
      next: order => {
        this.editingOrder = order; this.editingId = id; this.showForm = true;
        this.orderDate = order.orderDate.slice(0, 10); this.stockistId = order.stockistId;
        this.remarks = order.remarks ?? '';
        this.lines = order.items.map(x => ({ productId: x.productId, quantity: x.quantity }));
      }, error: e => this.handleError(e)
    });
  }
  saveOrder() {
    this.error = ''; this.message = '';
    if (!this.stockistId) { this.error = 'Please select a stockist.'; return; }
    if (!this.orderDate) { this.error = 'Please select an order date.'; return; }
    if (this.lines.some(x => !x.productId || !x.quantity || x.quantity < 1)) {
      this.error = 'Select a product and enter a quantity greater than zero for every row.'; return;
    }
    const payload: SaveOrderRequest = {
      stockistId: this.stockistId, orderDate: this.orderDate, remarks: this.remarks,
      items: this.lines.map(x => ({ productId: Number(x.productId), quantity: Number(x.quantity) }))
    };
    this.saving = true;
    const request = this.editingId ? this.api.updateOrder(this.editingId, payload) : this.api.createOrder(payload);
    request.subscribe({
      next: result => {
        this.saving = false; this.message = `Order ${result.orderNumber} saved successfully.`;
        this.showForm = false; this.resetForm(); this.loadOrders();
      },
      error: e => { this.saving = false; this.handleError(e); }
    });
  }
  cancelForm() { this.showForm = false; this.resetForm(); this.error = ''; }
  resetForm() {
    this.editingId = null; this.editingOrder = null; this.orderDate = new Date().toISOString().slice(0, 10);
    this.stockistId = 0; this.remarks = ''; this.lines = [{ productId: 0, quantity: 1 }];
  }
  logout() { this.auth.logout(); location.href = '/login'; }
  private handleError(e: any) {
    if (e.status === 401) { this.auth.logout(); location.href = '/login'; return; }
    this.error = e.error?.message ?? e.error?.title ?? 'Something went wrong. Check that the backend and database are running.';
  }
}
