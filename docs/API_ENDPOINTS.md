# API endpoints

Base URL: `http://localhost:5080`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | No | Login and receive JWT |
| GET | `/api/stockists` | Yes | Active stockists |
| GET | `/api/products` | Yes | Active products with rates |
| GET | `/api/orders` | Yes | List orders |
| GET | `/api/orders/{id}` | Yes | Get order |
| POST | `/api/orders` | Yes | Create order |
| PUT | `/api/orders/{id}` | Yes | Update order |

Example create/update JSON:
```json
{
  "stockistId": 1,
  "orderDate": "2026-12-03",
  "remarks": "Please deliver this week",
  "items": [
    { "productId": 1, "quantity": 10 },
    { "productId": 2, "quantity": 5 }
  ]
}
```

Rates are taken from the Products table by the backend. The browser does not submit a rate or amount.
