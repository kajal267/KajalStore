# KajalStore – E-Commerce Web Application

A full-stack e-commerce web application built using Spring Boot, React.js, and PostgreSQL.

## Project Overview

KajalStore is an online shopping platform where customers can browse products, manage their shopping cart, maintain wishlists, place orders, and manage their profiles. Administrators can manage products, categories, and customer orders.

## Technologies Used

### Backend
- Java 17
- Spring Boot
- Spring Security
- JWT Authentication
- Spring Data JPA
- PostgreSQL
- Maven

### Frontend
- React.js
- JavaScript
- Axios
- React Router DOM
- HTML and CSS

### Development Tools
- IntelliJ IDEA Community Edition
- PostgreSQL 16
- pgAdmin
- Node.js
- Git and GitHub

## Project Structure

```text
KajalStore/
│
├── Ecommerce/                  # Spring Boot Backend
│   ├── src/
│   ├── pom.xml
│   └── ...
│
├── ecommerce-frontend/         # React Frontend
│   ├── src/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

## Features

### Customer Features
- User Registration and Login
- JWT Authentication
- Browse Products
- Product Search and Filtering
- Product Sorting
- Product Details
- Shopping Cart
- Wishlist Management
- Product Reviews and Ratings
- User Profile Management
- Order Management

### Admin Features
- Admin Dashboard
- Add, Edit and Delete Products
- Product Image Upload
- Category Management
- Order Management
- Role-Based Access Control

## Database

Database: PostgreSQL

Database Name: `ecommerce_db`

## Backend Setup

1. Open the `Ecommerce` backend folder in IntelliJ IDEA.
2. Configure PostgreSQL credentials in your local `application-local.properties`.
3. Configure your secure JWT secret.
4. Start the Spring Boot application.

Backend URL:

`http://localhost:8080`

## Frontend Setup

Open a terminal inside the `ecommerce-frontend` folder.

Install dependencies:

```bash
npm install
```

Start the React application:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5174`

## Security

- JWT-based authentication.
- Password encryption using BCrypt.
- Role-based authorization.
- Private database credentials and JWT secrets.
- Environment-specific configuration.

Never commit passwords, JWT secrets, or private configuration files to GitHub.

## Developer

**Project Name:** KajalStore

**Project Type:** Full Stack E-Commerce Application

**Backend:** Spring Boot

**Frontend:** React.js

**Database:** PostgreSQL

---
## Application Screenshots

### Login Page
![Login Page](screenshots/login.png)

### Registration Page
![Registration Page](screenshots/registration.png)

### Home Page
![Home Page](screenshots/home.png)

### Profile Page
![Profile Page](screenshots/Profile.png)

### Products Page
![Products Page](screenshots/products.png)

### Product Details
![Product Details](screenshots/product-details.png)

### Product Status
![Shopping Cart](screenshots/order-status.png)

### Rating & Comment
![Shopping Cart](screenshots/rating-comment.png)

### Shopping Cart
![Shopping Cart](screenshots/cart.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### Admin Manage Order
![Admin Manage Order](screenshots/manage-order.png)

### Admin Manage Category
![Admin Manage Category](screenshots/admin-category.png)
Developed as a full-stack web development project.
