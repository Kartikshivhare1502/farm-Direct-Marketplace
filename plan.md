# 🌾 **FarmDirect — Connecting Farmers & Traders Directly**

## 🧭 Overview

**FarmDirect** is a role-based platform where:

- **Farmers** can list their produce with photos, price, and quantity.
- **Traders** can browse approved listings and place direct orders.
- **Admins** verify, manage, and analyze all platform activity.

This removes the middleman, ensuring **better prices for farmers** and **fresher produce for buyers**.

---

## ⚙️ Tech Stack Overview

| Layer              | Technology                | Purpose                   |
| ------------------ | ------------------------- | ------------------------- |
| **Frontend**       | React (Vite) + TypeScript | UI development            |
| **Routing**        | React Router              | Role-based navigation     |
| **UI Components**  | Shadcn UI                 | Consistent styling        |
| **Backend**        | Express.js (TypeScript)   | REST API                  |
| **Database**       | MongoDB                   | Data persistence          |
| **Authentication** | JWT                       | Role-based access control |
| **File Handling**  | Multer                    | Image uploads             |

---

## 🧩 System Architecture

```mermaid
graph TD
    subgraph Frontend [Frontend (React + Vite)]
        A1[React Router] --> A2[Farmer Views]
        A1 --> A3[Trader Views]
        A1 --> A4[Admin Views]
    end

    subgraph Backend [Express.js API]
        B1[Auth ]
        B2[Product ]
        B3[Order ]
        B4[Admin ]
    end

    subgraph Database [MongoDB]
        C1[(Users Collection)]
        C2[(Products Collection)]
        C3[(Orders Collection)]
    end

    A2 -->|HTTP| Backend
    A3 -->|HTTP| Backend
    A4 -->|HTTP| Backend

    Backend --> Database
```

---

## 🧱 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS {
        string _id PK
        string name
        string email
        string password
        string role "FARMER | TRADER | ADMIN"
        string phone
        object address "state, district, pin"
        boolean isVerified
    }

    PRODUCTS {
        string _id PK
        string farmerId FK
        string name
        string description
        string category
        string[] images
        number price
        string priceUnit "per kg / per quintal / per nos"
        number quantity
        string status "PENDING | APPROVED"
    }

    ORDERS {
        string _id PK
        string productId FK
        string farmerId FK
        string traderId FK
        number quantity
        number totalAmount
        string status "PENDING | CONFIRMED | COMPLETED"
        date orderDate
    }

    USERS ||--o{ PRODUCTS : "owns"
    USERS ||--o{ ORDERS : "places"
    PRODUCTS ||--o{ ORDERS : "is ordered in"
```

---

## 🔄 Data Flow Diagram (DFD - Level 1)

```mermaid
graph TD
    U1[Farmer] -->|Registers / Logs in| S1[Auth API]
    U2[Trader] -->|Registers / Logs in| S1
    U3[Admin] -->|Login| S1

    S1 -->|JWT Tokens| U1
    S1 -->|JWT Tokens| U2
    S1 -->|JWT Tokens| U3

    U1 -->|Uploads Produce| S2[Products API]
    S2 -->|Save Product| DB[(MongoDB)]
    U3 -->|Approves Product| S2
    U2 -->|Browses Approved Products| S2

    U2 -->|Places Order| S3[Orders API]
    S3 -->|Save Order| DB
    S3 -->|Notify Farmer| U1

    U3 -->|Views Analytics & Reports| S4[Admin API]
    S4 --> DB
```

---

## 🧭 User Journey Flow

```mermaid
flowchart TD
    A[Visit Website] --> B[Register or Login]
    B --> C{Select Role}
    C -->|Farmer| D1[Farmer Dashboard]
    C -->|Trader| D2[Trader Dashboard]
    C -->|Admin| D3[Admin Panel]

    D1 --> E1[Add New Produce]
    D1 --> E2[Manage Listings]
    D2 --> F1[Browse Listings]
    D2 --> F2[Place Orders]
    D3 --> G1[Approve Listings]
    D3 --> G2[View Reports]
```

---

## 🧠 Component Hierarchy (Frontend)

```mermaid
graph TD
    ROOT[App.tsx] --> ROUTER[RouterProvider]
    ROUTER --> PUBLIC[Public Routes]
    ROUTER --> FARMER[Farmer Routes]
    ROUTER --> TRADER[Trader Routes]
    ROUTER --> ADMIN[Admin Routes]

    PUBLIC --> Login
    PUBLIC --> Register

    FARMER --> FarmerDashboard
    FARMER --> MyProducts
    FARMER --> NewProductForm
    FARMER --> FarmerOrders

    TRADER --> BrowseProducts
    TRADER --> ProductDetails
    TRADER --> MyOrders

    ADMIN --> AdminDashboard
    ADMIN --> PendingApprovals
    ADMIN --> UserManagement
    ADMIN --> Reports
```

---

## 📦 Backend Features Breakdown

| Features    | Responsibilities                                 |
| ----------- | ------------------------------------------------ |
| **Auth**    | Registration, Login, JWT issuance, Role Guards   |
| **Product** | CRUD for products, file uploads, approval system |
| **Order**   | Order placement, retrieval for farmers & traders |
| **Admin**   | Product approval, analytics, user management     |

---

## 📡 API Endpoints Summary

### **Auth**

```
POST /auth/register
POST /auth/login
GET /auth/me
```

### **Products**

```
GET /products                  → Public approved listings
POST /products                 → Farmer adds new produce
GET /products/my-products      → Farmer’s own listings
PUT /products/:id              → Farmer updates listing
```

### **Orders**

```
POST /orders                   → Trader places order
GET /orders/received           → Farmer views incoming orders
GET /orders/placed             → Trader views placed orders
```

### **Admin**

```
GET /admin/pending-products
PUT /admin/products/:id/approve
GET /admin/users
GET /admin/analytics
```

---

## 🗂️ Database Collections Summary

| Collection   | Key Fields                                        | Notes                                   |
| ------------ | ------------------------------------------------- | --------------------------------------- |
| **users**    | name, email, password, role, phone, address       | Used for all authentication & roles     |
| **products** | farmerId, name, price, quantity, status, images[] | Submitted by farmers, approved by admin |
| **orders**   | productId, traderId, quantity, totalAmount        | Created when a trader purchases         |

---

## 📊 Admin Dashboard Features

| Section             | Description                                            |
| ------------------- | ------------------------------------------------------ |
| **Approvals**       | Review and approve pending listings                    |
| **User Management** | Enable/disable accounts                                |
| **Reports**         | View total sales, top products, active farmers/traders |
| **Analytics**       | Show stats like total revenue, top regions, etc.       |

---

## 🧩 Implementation Timeline (MVP)

| Phase       | Week     | Focus                                      |
| ----------- | -------- | ------------------------------------------ |
| **Phase 1** | Week 1–2 | Setup project, authentication, basic UI    |
| **Phase 2** | Week 3–4 | Product CRUD, file upload, approval flow   |
| **Phase 3** | Week 5   | Product browsing, order placement          |
| **Phase 4** | Week 6   | Admin dashboard, analytics, polish, deploy |

---

## 🧰 Simplifications (for MVP)

- Single frontend app with **role-based views**
- Direct **fixed-price purchase** (no negotiation)
- **Monolithic backend** (no microservices)
- **Local storage** for product images (extendable later)
- **Basic analytics** via MongoDB aggregations

---

## 🚀 Future Enhancements (Post-MVP)

- Real-time notifications via Socket.io
- AI-driven demand prediction
- Delivery tracking system
- Integrated payment gateway
- Cloud image storage (AWS S3 / Cloudinary)
- Multi-language support for rural accessibility

---

## 🌐 System Flow Summary

```mermaid
sequenceDiagram
    participant Farmer
    participant Frontend
    participant Backend
    participant MongoDB
    participant Admin
    participant Trader

    Farmer->>Frontend: Register / Login
    Frontend->>Backend: POST /auth/register or /auth/login
    Backend->>MongoDB: Save user
    MongoDB-->>Backend: OK
    Backend-->>Frontend: JWT + User Role

    Farmer->>Frontend: Add Product
    Frontend->>Backend: POST /products (status=PENDING)
    Backend->>MongoDB: Save product

    Admin->>Frontend: View Pending Products
    Frontend->>Backend: GET /admin/pending-products
    Admin->>Frontend: Approve Listing
    Frontend->>Backend: PUT /admin/products/:id/approve
    Backend->>MongoDB: Update status=APPROVED

    Trader->>Frontend: Browse Listings
    Frontend->>Backend: GET /products
    Trader->>Frontend: Place Order
    Frontend->>Backend: POST /orders
    Backend->>MongoDB: Save order
    Backend-->>Farmer: Notify of new order
```

---

## ✅ Summary

| Goal                    | Achieved |
| ----------------------- | -------- |
| Farmer uploads produce  | ✅       |
| Admin approves listing  | ✅       |
| Traders browse and buy  | ✅       |
| Role-based dashboards   | ✅       |
| Extendable architecture | ✅       |
