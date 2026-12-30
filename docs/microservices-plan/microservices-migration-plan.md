# Saraya Eats: Microservices Migration Plan
## Phase 2 & 3 - Architectural Analysis and Partial Refactoring

**Date:** December 28, 2025  
**Project:** Saraya Eats E-Commerce Platform  
**Current State:** Monolithic Architecture (Phase 1 Complete)  
**Target State:** Microservices Architecture

---

## Table of Contents
1. [Task 1: Bottleneck Analysis](#task-1-bottleneck-analysis)
2. [Task 2: Visual Documentation (C4 Model)](#task-2-visual-documentation-c4-model)
3. [Task 3: Refactoring Strategy - Product Service](#task-3-refactoring-strategy---product-service)
4. [Implementation Roadmap](#implementation-roadmap)

---

## Task 1: Bottleneck Analysis

### Executive Summary
The current monolithic implementation exhibits **tight coupling** across User, Product, Cart, and Order modules through:
- Shared SQLite database with foreign key constraints
- Direct SQL JOINs across module boundaries
- Service-to-service dependencies within the same process
- Shared authentication middleware and Socket.IO instance

### 1.1 Identified Coupling Points

#### **Critical Coupling Issues**

##### 1. **Database-Level Coupling (Severity: HIGH)**

**Foreign Key Constraints:**
```sql
-- cart_items table
FOREIGN KEY (cart_id) REFERENCES carts(id)
FOREIGN KEY (product_id) REFERENCES products(id)

-- order_items table
FOREIGN KEY (order_id) REFERENCES orders(id)
FOREIGN KEY (product_id) REFERENCES products(id)

-- orders table
FOREIGN KEY (user_id) REFERENCES users(id)

-- carts table
FOREIGN KEY (user_id) REFERENCES users(id)
```

**Impact:** 
- Cannot split database without breaking referential integrity
- Cascading deletes/updates will fail across service boundaries
- Transaction boundaries span multiple domains

##### 2. **Cross-Module SQL JOINs (Severity: HIGH)**

**Location:** `src/models/cartModel.js` (Lines 40-45)
```javascript
const sql = `
    SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.image_url, 
           (ci.quantity * p.price) as total
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id  // CROSS-MODULE JOIN
    WHERE ci.cart_id = ?
`;
```

**Location:** `src/models/orderModel.js` (Lines 26-31, 44-50, 57-62)
```javascript
// Orders JOIN Users
SELECT o.*, u.username 
FROM orders o 
JOIN users u ON o.user_id = u.id  // CROSS-MODULE JOIN

// Order Items JOIN Products
SELECT oi.*, p.name as product_name, p.description
FROM order_items oi
JOIN products p ON oi.product_id = p.id  // CROSS-MODULE JOIN
```

**Impact:**
- Cannot execute these queries when data is in separate databases
- Performance degradation when replaced with API calls
- Potential data consistency issues

##### 3. **Service Layer Dependencies (Severity: MEDIUM)**

**Location:** `src/services/orderService.js` (Lines 1-2, 6, 11, 30)
```javascript
const orderModel = require('../models/orderModel');
const cartModel = require('../models/cartModel');  // CROSS-MODULE DEPENDENCY

// Checkout process tightly couples Order and Cart
cartModel.getCartByUserId(userId, ...)
cartModel.getCartItems(cart.id, ...)
cartModel.clearCart(cart.id, ...)
```

**Impact:**
- Order service cannot function without direct Cart service access
- Synchronous coupling prevents independent scaling
- Shared transaction boundaries

##### 4. **Shared Infrastructure (Severity: MEDIUM)**

**Location:** `src/app.js` (Lines 1, 32-36)
```javascript
// Single database connection shared by all modules
const db = require('./config/database');

// Single Socket.IO instance shared across all controllers
app.use((req, res, next) => {
    req.io = io;  // SHARED STATE
    next();
});
```

**Impact:**
- Cannot deploy services independently
- Single point of failure
- Resource contention

##### 5. **Authentication Coupling (Severity: LOW-MEDIUM)**

**Location:** All route files use shared `authMiddleware.js`
```javascript
const { authenticate, authorize } = require('../middleware/authMiddleware');
```

**Impact:**
- JWT validation logic duplicated or requires shared library
- User session management centralized
- Token revocation requires coordination

---

### 1.2 Biggest Challenges for Service Separation

#### **Challenge 1: Data Consistency Without Distributed Transactions**

**Problem:**
The checkout process (`orderService.js`) performs multiple operations that currently rely on ACID guarantees:
1. Read cart items
2. Calculate total
3. Create order
4. Create order items
5. Clear cart

**Current Solution:** Single SQLite transaction  
**Microservices Challenge:** No distributed transaction support

**Mitigation Strategies:**
- Implement **Saga Pattern** (orchestration or choreography)
- Use **Event Sourcing** for audit trail
- Implement **Compensating Transactions** for rollback
- Accept **Eventual Consistency** where appropriate

---

#### **Challenge 2: Performance Degradation from JOIN Elimination**

**Problem:**
Current implementation uses efficient SQL JOINs:
- `getCartItems()`: Single query returns cart + product details
- `getAllOrdersWithItems()`: Nested queries with JOINs

**Microservices Challenge:**
- Replace JOINs with multiple API calls (N+1 problem)
- Network latency vs. database query speed
- Data duplication vs. real-time accuracy

**Mitigation Strategies:**
- Implement **API Gateway** with response aggregation
- Use **GraphQL** for flexible data fetching
- Implement **CQRS** with denormalized read models
- Cache frequently accessed data (Redis)
- Use **Backend for Frontend (BFF)** pattern

---

#### **Challenge 3: Referential Integrity Across Services**

**Problem:**
Current foreign keys enforce:
- Cannot delete product if in cart/order
- Cannot delete user if has orders
- Orphaned records prevented automatically

**Microservices Challenge:**
- No database-level enforcement
- Eventual consistency windows
- Potential orphaned references

**Mitigation Strategies:**
- Implement **Soft Deletes** (mark as deleted, don't remove)
- Use **Event-Driven Cleanup** (listen for deletion events)
- Implement **Referential Integrity Checks** in application layer
- Use **Distributed Sagas** for cascading operations

---

#### **Challenge 4: Service Discovery and Communication**

**Problem:**
Current monolith uses direct function calls:
```javascript
const cartModel = require('../models/cartModel');
cartModel.getCartItems(cartId, callback);
```

**Microservices Challenge:**
- Services need to locate each other dynamically
- Handle service failures gracefully
- Manage API versioning

**Mitigation Strategies:**
- Implement **Service Registry** (Consul, Eureka)
- Use **API Gateway** (Kong, Express Gateway)
- Implement **Circuit Breaker** pattern (resilience)
- Use **gRPC** or **REST** with proper versioning

---

#### **Challenge 5: Real-Time Communication (Socket.IO)**

**Problem:**
Current implementation shares single Socket.IO instance:
```javascript
req.io.to(`user_${userId}`).emit('orderStatusUpdate', ...)
req.io.to('admins').emit('newOrder', ...)
```

**Microservices Challenge:**
- Services cannot directly emit to clients
- Need centralized WebSocket management
- Session affinity requirements

**Mitigation Strategies:**
- Implement **Message Broker** (RabbitMQ, Redis Pub/Sub)
- Use **API Gateway** for WebSocket termination
- Implement **Event Bus** for service-to-client events
- Consider **Server-Sent Events (SSE)** as alternative

---

#### **Challenge 6: Authentication & Authorization**

**Problem:**
Shared JWT middleware validates tokens:
```javascript
const { authenticate, authorize } = require('../middleware/authMiddleware');
```

**Microservices Challenge:**
- Each service needs to validate tokens
- User data duplication vs. service calls
- Token revocation coordination

**Mitigation Strategies:**
- Implement **API Gateway** authentication
- Use **JWT with short expiration** + refresh tokens
- Implement **Shared Authentication Service**
- Use **OAuth 2.0** / **OpenID Connect**
- Cache user permissions in each service

---

### 1.3 Module Coupling Matrix

| Module  | User | Product | Cart | Order | Analytics |
|---------|------|---------|------|-------|-----------|
| **User**     | -    | None    | FK   | FK    | Read      |
| **Product**  | None | -       | FK   | FK    | Read      |
| **Cart**     | FK   | JOIN    | -    | Read  | None      |
| **Order**    | JOIN | JOIN    | Write| -     | Read      |
| **Analytics**| Read | Read    | Read | Read  | -         |

**Legend:**
- **FK**: Foreign Key Constraint
- **JOIN**: SQL JOIN Operation
- **Read**: Read-only dependency
- **Write**: Write operation dependency

---

### 1.4 Risk Assessment

| Risk | Severity | Probability | Impact | Mitigation Priority |
|------|----------|-------------|--------|---------------------|
| Data inconsistency during migration | High | Medium | Critical | **P0** |
| Performance degradation | Medium | High | High | **P1** |
| Downtime during cutover | High | Low | Critical | **P0** |
| Increased operational complexity | Medium | High | Medium | **P2** |
| Loss of transactional guarantees | High | High | High | **P0** |
| Socket.IO session management | Medium | Medium | Medium | **P1** |

---

## Task 2: Visual Documentation (C4 Model)

### 2.1 System Context Diagram

```mermaid
C4Context
    title System Context Diagram - Saraya Eats Platform

    Person(student, "Student", "University student ordering food")
    Person(admin, "Admin", "Cafeteria staff managing orders")
    
    System(sarayaEats, "Saraya Eats Platform", "E-commerce platform for university cafeteria")
    
    System_Ext(browser, "Web Browser", "Chrome, Firefox, Safari")
    System_Ext(database, "SQLite Database", "Persistent data storage")
    
    Rel(student, browser, "Uses", "HTTPS")
    Rel(admin, browser, "Uses", "HTTPS")
    Rel(browser, sarayaEats, "Interacts with", "REST API, WebSocket")
    Rel(sarayaEats, database, "Reads/Writes", "SQL")
    
    UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

### 2.2 Container Diagram - Current Monolith

```mermaid
C4Container
    title Container Diagram - Current Monolithic Architecture

    Person(student, "Student", "Orders food")
    Person(admin, "Admin", "Manages orders")

    Container_Boundary(monolith, "Saraya Eats Monolith") {
        Container(webApp, "Web Application", "Express.js", "Serves static HTML/CSS/JS")
        Container(apiGateway, "API Layer", "Express Routes", "REST endpoints")
        Container(socketIO, "WebSocket Server", "Socket.IO", "Real-time updates")
        
        Container_Boundary(services, "Service Layer") {
            Component(userService, "User Service", "Node.js", "User management")
            Component(productService, "Product Service", "Node.js", "Product catalog")
            Component(cartService, "Cart Service", "Node.js", "Shopping cart")
            Component(orderService, "Order Service", "Node.js", "Order processing")
            Component(analyticsService, "Analytics Service", "Node.js", "Reporting")
        }
        
        Container_Boundary(dataLayer, "Data Access Layer") {
            Component(userModel, "User Model", "SQL queries")
            Component(productModel, "Product Model", "SQL queries")
            Component(cartModel, "Cart Model", "SQL queries")
            Component(orderModel, "Order Model", "SQL queries")
        }
    }

    ContainerDb(db, "Database", "SQLite", "Stores all application data")

    Rel(student, webApp, "Uses", "HTTPS")
    Rel(admin, webApp, "Uses", "HTTPS")
    Rel(webApp, apiGateway, "Routes to")
    Rel(apiGateway, userService, "Calls")
    Rel(apiGateway, productService, "Calls")
    Rel(apiGateway, cartService, "Calls")
    Rel(apiGateway, orderService, "Calls")
    Rel(apiGateway, socketIO, "Emits events")
    
    Rel(userService, userModel, "Uses")
    Rel(productService, productModel, "Uses")
    Rel(cartService, cartModel, "Uses")
    Rel(orderService, orderModel, "Uses")
    Rel(orderService, cartModel, "Uses", "TIGHT COUPLING")
    
    Rel(userModel, db, "Reads/Writes")
    Rel(productModel, db, "Reads/Writes")
    Rel(cartModel, db, "Reads/Writes + JOINs products")
    Rel(orderModel, db, "Reads/Writes + JOINs users, products")

    UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="1")
```

### 2.3 Container Diagram - Target Microservices Architecture

```mermaid
C4Container
    title Container Diagram - Target Microservices Architecture

    Person(student, "Student")
    Person(admin, "Admin")

    Container(spa, "Single Page App", "HTML/CSS/JS", "User interface")
    Container(apiGateway, "API Gateway", "Express Gateway/Kong", "Routes requests, aggregates responses")
    Container(wsGateway, "WebSocket Gateway", "Socket.IO", "Real-time event distribution")

    Container_Boundary(userBoundary, "User Service") {
        Container(userAPI, "User API", "Express.js", "User management endpoints")
        ContainerDb(userDB, "User DB", "PostgreSQL", "User data")
    }

    Container_Boundary(productBoundary, "Product Service") {
        Container(productAPI, "Product API", "Express.js", "Product catalog endpoints")
        ContainerDb(productDB, "Product DB", "PostgreSQL", "Product data")
    }

    Container_Boundary(cartBoundary, "Cart Service") {
        Container(cartAPI, "Cart API", "Express.js", "Shopping cart endpoints")
        ContainerDb(cartDB, "Cart DB", "Redis", "Session-based cart data")
    }

    Container_Boundary(orderBoundary, "Order Service") {
        Container(orderAPI, "Order API", "Express.js", "Order processing endpoints")
        ContainerDb(orderDB, "Order DB", "PostgreSQL", "Order data")
    }

    Container(messageBroker, "Message Broker", "RabbitMQ/Redis", "Async event distribution")

    Rel(student, spa, "Uses", "HTTPS")
    Rel(admin, spa, "Uses", "HTTPS")
    Rel(spa, apiGateway, "API calls", "REST/JSON")
    Rel(spa, wsGateway, "Subscribes", "WebSocket")

    Rel(apiGateway, userAPI, "Routes", "HTTP")
    Rel(apiGateway, productAPI, "Routes", "HTTP")
    Rel(apiGateway, cartAPI, "Routes", "HTTP")
    Rel(apiGateway, orderAPI, "Routes", "HTTP")

    Rel(userAPI, userDB, "Reads/Writes")
    Rel(productAPI, productDB, "Reads/Writes")
    Rel(cartAPI, cartDB, "Reads/Writes")
    Rel(cartAPI, productAPI, "Gets product details", "HTTP")
    Rel(orderAPI, orderDB, "Reads/Writes")
    Rel(orderAPI, cartAPI, "Gets cart", "HTTP")
    Rel(orderAPI, productAPI, "Validates products", "HTTP")
    Rel(orderAPI, userAPI, "Validates user", "HTTP")

    Rel(orderAPI, messageBroker, "Publishes events", "AMQP")
    Rel(cartAPI, messageBroker, "Subscribes to events", "AMQP")
    Rel(messageBroker, wsGateway, "Pushes events", "AMQP")
    Rel(wsGateway, spa, "Emits updates", "WebSocket")

    UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="2")
```

### 2.4 Component Diagram - Product Service (Detailed)

```mermaid
C4Component
    title Component Diagram - Product Service (Target Architecture)

    Container_Boundary(productService, "Product Service") {
        Component(productController, "Product Controller", "Express Router", "Handles HTTP requests")
        Component(productBusiness, "Product Business Logic", "Service Layer", "Validation, business rules")
        Component(productRepo, "Product Repository", "Data Access", "Database operations")
        Component(cacheManager, "Cache Manager", "Redis Client", "Product caching")
        Component(eventPublisher, "Event Publisher", "Message Client", "Publishes product events")
        
        ComponentDb(productDB, "Product Database", "PostgreSQL", "Products, categories, inventory")
    }

    Container_Ext(apiGateway, "API Gateway", "Routes requests")
    Container_Ext(messageBroker, "Message Broker", "Event distribution")
    Container_Ext(redis, "Redis Cache", "Distributed cache")

    Rel(apiGateway, productController, "Routes requests", "HTTP")
    Rel(productController, productBusiness, "Calls")
    Rel(productBusiness, productRepo, "Queries")
    Rel(productBusiness, cacheManager, "Checks cache")
    Rel(productBusiness, eventPublisher, "Publishes events")
    
    Rel(productRepo, productDB, "SQL queries")
    Rel(cacheManager, redis, "Get/Set")
    Rel(eventPublisher, messageBroker, "Publish", "AMQP")

    UpdateLayoutConfig($c4ShapeInRow="2")
```

---

## Task 3: Refactoring Strategy - Product Service

### 3.1 Data Management Strategy

#### **3.1.1 Database Separation Approach**

We'll use the **Strangler Fig Pattern** to gradually migrate the Product domain:

**Phase 1: Schema Extraction (Week 1-2)**
```sql
-- New Product Service Database Schema
CREATE DATABASE saraya_products;

-- Products Table (migrated)
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    category_id INTEGER REFERENCES categories(id),
    image_url TEXT,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories Table (migrated)
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inventory Table (new - not in monolith)
CREATE TABLE inventory (
    id SERIAL PRIMARY KEY,
    product_id INTEGER REFERENCES products(id),
    quantity INTEGER DEFAULT 0,
    reserved_quantity INTEGER DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_available ON products(is_available);
CREATE INDEX idx_inventory_product ON inventory(product_id);
```

**Phase 2: Data Migration Strategy**

**Option A: Dual-Write Pattern (Recommended for minimal downtime)**
```
1. Deploy Product Service alongside monolith
2. Modify monolith to write to BOTH databases
3. Backfill historical data
4. Verify data consistency
5. Switch reads to Product Service
6. Remove dual-write logic
7. Decommission monolith product tables
```

**Option B: Database Replication**
```
1. Set up PostgreSQL with Foreign Data Wrapper (FDW)
2. Replicate SQLite data to PostgreSQL
3. Switch application to PostgreSQL
4. Remove SQLite dependency
```

**Migration Script Example:**
```javascript
// scripts/migrate-products.js
const sqlite3 = require('sqlite3');
const { Pool } = require('pg');

const sqliteDb = new sqlite3.Database('./saraya_eats.db');
const pgPool = new Pool({
    host: 'localhost',
    database: 'saraya_products',
    user: 'product_service',
    password: process.env.PRODUCT_DB_PASSWORD
});

async function migrateProducts() {
    return new Promise((resolve, reject) => {
        sqliteDb.all('SELECT * FROM products', async (err, products) => {
            if (err) return reject(err);
            
            for (const product of products) {
                await pgPool.query(
                    `INSERT INTO products (id, name, description, price, category_id, image_url, is_available, created_at)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                     ON CONFLICT (id) DO UPDATE SET
                        name = EXCLUDED.name,
                        description = EXCLUDED.description,
                        price = EXCLUDED.price,
                        category_id = EXCLUDED.category_id,
                        image_url = EXCLUDED.image_url,
                        is_available = EXCLUDED.is_available`,
                    [product.id, product.name, product.description, product.price, 
                     product.category, product.image_url, product.is_available, product.created_at]
                );
            }
            resolve();
        });
    });
}

migrateProducts()
    .then(() => console.log('Migration complete'))
    .catch(err => console.error('Migration failed:', err));
```

---

#### **3.1.2 Handling Foreign Key Relationships**

**Problem:** Current foreign keys in monolith:
```sql
-- cart_items references products
FOREIGN KEY (product_id) REFERENCES products(id)

-- order_items references products
FOREIGN KEY (product_id) REFERENCES products(id)
```

**Solution: Replace with Application-Level Integrity**

**1. Product ID as External Reference**
```javascript
// In Cart Service - store product_id as string/integer
// No foreign key constraint
{
    cart_id: 123,
    product_id: 456,  // Reference to Product Service
    quantity: 2,
    product_snapshot: {  // Denormalized data
        name: "Burger",
        price: 5.99,
        image_url: "/uploads/burger.jpg"
    }
}
```

**2. Event-Driven Validation**
```javascript
// Cart Service validates product exists before adding
async function addToCart(userId, productId, quantity) {
    // Call Product Service API
    const product = await productServiceClient.getProduct(productId);
    
    if (!product || !product.is_available) {
        throw new Error('Product not available');
    }
    
    // Store snapshot to avoid future lookups
    await cartRepository.addItem({
        user_id: userId,
        product_id: productId,
        quantity: quantity,
        product_snapshot: {
            name: product.name,
            price: product.price,
            image_url: product.image_url
        }
    });
}
```

**3. Eventual Consistency for Product Updates**
```javascript
// Product Service publishes events
productEventPublisher.publish('product.updated', {
    product_id: 456,
    name: "Premium Burger",
    price: 6.99,
    is_available: true
});

// Cart Service subscribes and updates snapshots
cartEventSubscriber.on('product.updated', async (event) => {
    await cartRepository.updateProductSnapshot(
        event.product_id,
        event
    );
});

// Order Service stores immutable snapshot (no updates)
```

---

#### **3.1.3 Data Consistency Patterns**

**Pattern 1: Saga Pattern for Checkout**

Current monolith checkout (single transaction):
```javascript
BEGIN TRANSACTION
    1. Get cart items
    2. Create order
    3. Create order items
    4. Clear cart
COMMIT
```

Microservices Saga (orchestrated):
```javascript
// Order Service orchestrates the saga
async function checkoutSaga(userId) {
    const sagaId = generateSagaId();
    
    try {
        // Step 1: Get cart (Cart Service)
        const cart = await cartService.getCart(userId);
        if (!cart.items.length) throw new Error('Empty cart');
        
        // Step 2: Reserve inventory (Product Service)
        const reservationId = await productService.reserveInventory(
            cart.items.map(i => ({ product_id: i.product_id, quantity: i.quantity }))
        );
        
        // Step 3: Create order (Order Service - local)
        const order = await orderRepository.createOrder({
            user_id: userId,
            total_amount: cart.total,
            status: 'pending',
            saga_id: sagaId
        });
        
        // Step 4: Create order items (Order Service - local)
        await orderRepository.createOrderItems(order.id, cart.items);
        
        // Step 5: Clear cart (Cart Service)
        await cartService.clearCart(userId);
        
        // Step 6: Confirm inventory reservation (Product Service)
        await productService.confirmReservation(reservationId);
        
        // Step 7: Publish order created event
        await eventPublisher.publish('order.created', { order_id: order.id });
        
        return order;
        
    } catch (error) {
        // Compensating transactions
        await compensateCheckout(sagaId, error);
        throw error;
    }
}

async function compensateCheckout(sagaId, error) {
    // Rollback in reverse order
    // 1. Release inventory reservation
    // 2. Delete order items
    // 3. Delete order
    // 4. Restore cart (if needed)
    console.error(`Saga ${sagaId} failed: ${error.message}`);
    // Implementation details...
}
```

**Pattern 2: Event Sourcing for Product Changes**
```javascript
// Product Service stores all changes as events
const events = [
    { type: 'ProductCreated', product_id: 456, name: 'Burger', price: 5.99 },
    { type: 'PriceUpdated', product_id: 456, old_price: 5.99, new_price: 6.99 },
    { type: 'ProductDisabled', product_id: 456, reason: 'Out of stock' }
];

// Rebuild state by replaying events
function rebuildProductState(productId) {
    const events = eventStore.getEvents(productId);
    return events.reduce((state, event) => applyEvent(state, event), {});
}
```

---

### 3.2 API Specification - Product Service

#### **3.2.1 OpenAPI 3.0 Specification**

```yaml
openapi: 3.0.3
info:
  title: Saraya Eats - Product Service API
  description: |
    Product Catalog and Inventory Management Service
    
    This service manages:
    - Product catalog (CRUD operations)
    - Categories
    - Product availability
    - Inventory tracking (future)
  version: 2.0.0
  contact:
    name: Saraya Eats Development Team
    email: dev@sarayaeats.com

servers:
  - url: https://api.sarayaeats.com/products/v2
    description: Production server
  - url: http://localhost:3002/api/v2
    description: Development server

tags:
  - name: Products
    description: Product catalog operations
  - name: Categories
    description: Product category management
  - name: Admin
    description: Administrative operations

paths:
  /products:
    get:
      tags:
        - Products
      summary: Get all available products
      description: Returns a list of all products that are currently available for purchase
      operationId: getProducts
      parameters:
        - name: category
          in: query
          description: Filter by category ID
          required: false
          schema:
            type: integer
        - name: available
          in: query
          description: Filter by availability status
          required: false
          schema:
            type: boolean
            default: true
        - name: page
          in: query
          description: Page number for pagination
          required: false
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          description: Number of items per page
          required: false
          schema:
            type: integer
            default: 20
            maximum: 100
      responses:
        '200':
          description: Successful response
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/Product'
                  pagination:
                    $ref: '#/components/schemas/Pagination'
        '400':
          $ref: '#/components/responses/BadRequest'
        '500':
          $ref: '#/components/responses/InternalServerError'

    post:
      tags:
        - Products
        - Admin
      summary: Create a new product
      description: Creates a new product in the catalog (Admin only)
      operationId: createProduct
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ProductCreate'
      responses:
        '201':
          description: Product created successfully
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    $ref: '#/components/schemas/Product'
        '400':
          $ref: '#/components/responses/BadRequest'
        '401':
          $ref: '#/components/responses/Unauthorized'
        '403':
          $ref: '#/components/responses/Forbidden'

  /products/{productId}:
    get:
      tags:
        - Products
      summary: Get product by ID
      description: Returns detailed information about a specific product
      operationId: getProductById
      parameters:
        - name: productId
          in: path
          required: true
          description: Product ID
          schema:
            type: integer
      responses:
        '200':
          description: Successful response
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    $ref: '#/components/schemas/Product'
        '404':
          $ref: '#/components/responses/NotFound'

    put:
      tags:
        - Products
        - Admin
      summary: Update product
      description: Updates an existing product (Admin only)
      operationId: updateProduct
      security:
        - bearerAuth: []
      parameters:
        - name: productId
          in: path
          required: true
          schema:
            type: integer
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ProductUpdate'
      responses:
        '200':
          description: Product updated successfully
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    $ref: '#/components/schemas/Product'
        '404':
          $ref: '#/components/responses/NotFound'

    delete:
      tags:
        - Products
        - Admin
      summary: Delete product
      description: Soft deletes a product (Admin only)
      operationId: deleteProduct
      security:
        - bearerAuth: []
      parameters:
        - name: productId
          in: path
          required: true
          schema:
            type: integer
      responses:
        '204':
          description: Product deleted successfully
        '404':
          $ref: '#/components/responses/NotFound'

  /products/{productId}/availability:
    patch:
      tags:
        - Products
        - Admin
      summary: Update product availability
      description: Enable or disable a product (Admin only)
      operationId: updateProductAvailability
      security:
        - bearerAuth: []
      parameters:
        - name: productId
          in: path
          required: true
          schema:
            type: integer
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - is_available
              properties:
                is_available:
                  type: boolean
      responses:
        '200':
          description: Availability updated
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    $ref: '#/components/schemas/Product'

  /products/batch:
    post:
      tags:
        - Products
      summary: Get multiple products by IDs
      description: Returns details for multiple products in a single request
      operationId: getProductsBatch
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - product_ids
              properties:
                product_ids:
                  type: array
                  items:
                    type: integer
                  maxItems: 100
      responses:
        '200':
          description: Successful response
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/Product'

  /categories:
    get:
      tags:
        - Categories
      summary: Get all categories
      description: Returns a list of all product categories
      operationId: getCategories
      responses:
        '200':
          description: Successful response
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/Category'

    post:
      tags:
        - Categories
        - Admin
      summary: Create category
      description: Creates a new product category (Admin only)
      operationId: createCategory
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - name
              properties:
                name:
                  type: string
                  maxLength: 100
                description:
                  type: string
      responses:
        '201':
          description: Category created
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    $ref: '#/components/schemas/Category'

components:
  schemas:
    Product:
      type: object
      properties:
        id:
          type: integer
          example: 456
        name:
          type: string
          example: "Premium Burger"
        description:
          type: string
          example: "Juicy beef patty with fresh vegetables"
        price:
          type: number
          format: decimal
          example: 6.99
        category:
          $ref: '#/components/schemas/Category'
        image_url:
          type: string
          format: uri
          example: "/uploads/burger.jpg"
        is_available:
          type: boolean
          example: true
        created_at:
          type: string
          format: date-time
        updated_at:
          type: string
          format: date-time

    ProductCreate:
      type: object
      required:
        - name
        - price
        - category_id
      properties:
        name:
          type: string
          maxLength: 255
        description:
          type: string
        price:
          type: number
          format: decimal
          minimum: 0
        category_id:
          type: integer
        image_url:
          type: string
          format: uri

    ProductUpdate:
      type: object
      properties:
        name:
          type: string
          maxLength: 255
        description:
          type: string
        price:
          type: number
          format: decimal
          minimum: 0
        category_id:
          type: integer
        image_url:
          type: string
          format: uri
        is_available:
          type: boolean

    Category:
      type: object
      properties:
        id:
          type: integer
          example: 1
        name:
          type: string
          example: "Burgers"
        description:
          type: string
          example: "All types of burgers"
        created_at:
          type: string
          format: date-time

    Pagination:
      type: object
      properties:
        page:
          type: integer
          example: 1
        limit:
          type: integer
          example: 20
        total:
          type: integer
          example: 150
        total_pages:
          type: integer
          example: 8

    Error:
      type: object
      properties:
        error:
          type: object
          properties:
            code:
              type: string
              example: "PRODUCT_NOT_FOUND"
            message:
              type: string
              example: "Product with ID 456 not found"
            details:
              type: object

  responses:
    BadRequest:
      description: Bad request
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
    
    Unauthorized:
      description: Unauthorized
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
    
    Forbidden:
      description: Forbidden
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
    
    NotFound:
      description: Resource not found
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
    
    InternalServerError:
      description: Internal server error
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'

  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```

---

#### **3.2.2 Service Communication Contracts**

**Cart Service → Product Service**
```javascript
// Cart Service needs product details when adding items
// GET /products/{productId}
// Response used to validate and store snapshot

interface ProductServiceClient {
    async getProduct(productId: number): Promise<Product>;
    async getProductsBatch(productIds: number[]): Promise<Product[]>;
}
```

**Order Service → Product Service**
```javascript
// Order Service needs to validate products during checkout
// POST /products/batch
// Response used to verify availability and prices

interface ProductServiceClient {
    async validateProducts(items: CartItem[]): Promise<ValidationResult>;
    async reserveInventory(items: CartItem[]): Promise<ReservationId>;
    async confirmReservation(reservationId: string): Promise<void>;
    async releaseReservation(reservationId: string): Promise<void>;
}
```

---

### 3.3 Implementation Roadmap

#### **Week 1-2: Foundation**
- [ ] Set up PostgreSQL database for Product Service
- [ ] Create database schema and migrations
- [ ] Implement data migration scripts
- [ ] Set up Product Service project structure
- [ ] Implement basic CRUD operations

#### **Week 3-4: API Development**
- [ ] Implement REST API endpoints (OpenAPI spec)
- [ ] Add authentication/authorization
- [ ] Implement caching layer (Redis)
- [ ] Add comprehensive error handling
- [ ] Write unit and integration tests

#### **Week 5-6: Integration**
- [ ] Deploy Product Service alongside monolith
- [ ] Implement dual-write in monolith
- [ ] Migrate historical data
- [ ] Update Cart Service to call Product API
- [ ] Update Order Service to call Product API

#### **Week 7-8: Event-Driven Features**
- [ ] Set up message broker (RabbitMQ/Redis)
- [ ] Implement event publishing (product.created, product.updated)
- [ ] Implement event subscribers in Cart/Order services
- [ ] Add saga orchestration for checkout
- [ ] Implement compensating transactions

#### **Week 9-10: Cutover**
- [ ] Switch all reads to Product Service
- [ ] Monitor performance and errors
- [ ] Remove dual-write logic
- [ ] Decommission monolith product tables
- [ ] Update documentation

---

## Implementation Roadmap

### Phase 2: Architectural Analysis (Current Phase)
**Duration:** 2 weeks  
**Status:** ✅ Complete (this document)

**Deliverables:**
- ✅ Bottleneck analysis report
- ✅ C4 diagrams (System Context, Container, Component)
- ✅ Coupling matrix
- ✅ Risk assessment

---

### Phase 3: Partial Refactoring - Product Service
**Duration:** 10 weeks  
**Status:** 🔄 Ready to start

**Milestones:**
1. **Database Setup** (Week 1-2)
2. **API Development** (Week 3-4)
3. **Integration** (Week 5-6)
4. **Event-Driven** (Week 7-8)
5. **Cutover** (Week 9-10)

---

### Phase 4: Remaining Services (Future)
**Duration:** 20 weeks  
**Status:** ⏳ Planned

**Order of Migration:**
1. User Service (Week 11-15)
2. Cart Service (Week 16-20)
3. Order Service (Week 21-25)
4. Analytics Service (Week 26-30)

---

## Success Criteria

### Technical Metrics
- [ ] Product Service handles 100% of product reads
- [ ] API response time < 200ms (p95)
- [ ] Zero data loss during migration
- [ ] 99.9% uptime during cutover
- [ ] All tests passing (unit, integration, E2E)

### Business Metrics
- [ ] No customer-facing downtime
- [ ] No order processing errors
- [ ] Maintain current performance levels
- [ ] Enable independent scaling of Product Service

---

## Appendix

### A. Technology Stack Recommendations

**Product Service:**
- **Runtime:** Node.js 18+ (LTS)
- **Framework:** Express.js 5.x
- **Database:** PostgreSQL 15+
- **Cache:** Redis 7+
- **Message Broker:** RabbitMQ 3.12+ or Redis Pub/Sub
- **API Documentation:** Swagger UI
- **Testing:** Jest, Supertest
- **Monitoring:** Prometheus + Grafana

### B. Security Considerations

1. **API Authentication:** JWT tokens validated at API Gateway
2. **Service-to-Service:** mTLS or API keys
3. **Database:** Encrypted connections, principle of least privilege
4. **Secrets Management:** Environment variables, AWS Secrets Manager
5. **Rate Limiting:** Implement at API Gateway level

### C. Monitoring & Observability

1. **Logging:** Structured JSON logs (Winston/Pino)
2. **Metrics:** Prometheus metrics (request rate, latency, errors)
3. **Tracing:** Distributed tracing (Jaeger/Zipkin)
4. **Alerting:** Alert on error rate > 1%, latency > 500ms

### D. Rollback Plan

If Product Service migration fails:
1. Switch API Gateway to route to monolith
2. Stop dual-write in Product Service
3. Continue dual-write from monolith
4. Investigate and fix issues
5. Retry migration after fixes

---

## Conclusion

This migration plan provides a **comprehensive, low-risk approach** to extracting the Product Service from your monolith. Key success factors:

1. **Incremental Migration:** Strangler Fig pattern minimizes risk
2. **Data Consistency:** Saga pattern handles distributed transactions
3. **Zero Downtime:** Dual-write ensures continuous operation
4. **Rollback Capability:** Can revert at any stage
5. **Clear Contracts:** OpenAPI spec defines service boundaries

**Next Steps:**
1. Review this plan with your team
2. Set up development environment for Product Service
3. Begin Week 1-2 tasks (Database Setup)
4. Schedule weekly progress reviews

**Questions or concerns?** Please review each section and provide feedback before proceeding with implementation.

---

**Document Version:** 1.0  
**Last Updated:** December 28, 2025  
**Author:** Senior Software Architect  
**Status:** Ready for Review
