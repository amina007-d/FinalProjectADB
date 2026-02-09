# Computer Peripherals Shop Web Application

## Project Description

**Online Shop** is a full-stack web application developed as a final project for the **Advanced Databases (NoSQL)** course. The system demonstrates practical usage of **MongoDB** in a real e-commerce scenario, covering data modeling, CRUD operations, advanced update operators, aggregation pipelines, authentication, and RESTful API design.

The application allows **users** to browse products, place orders, and pay for purchases, while **administrators** manage products, categories, and orders.

---

## Technology Stack

| Layer | Technology |
|------|-----------|
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB (Mongoose ODM) |
| **Frontend** | HTML, CSS, JavaScript |
| **Authentication** | JWT (JSON Web Tokens) |

---

## Main Features

- User registration and login  
- Role-based access control (**user / admin**)  
- Product and category management  
- Order creation and order history  
- Order payment functionality  
- MongoDB aggregation for **sales statistics (Top Products)**  
- Filtering, sorting, and pagination  
- Centralized error handling  
- Secure image proxy for external product images  

---

## Project Structure
```
NoSQL_FinalProject/
├── app.js
├── server.js
├── config/
│ └── db.js
├── models/
├── controllers/
├── routes/
├── middleware/
├── utils/
├── seed/
│ └── seedAdmin.js
├── public/
│ ├── assets/
│ └── *.html
└── README.md
```
---

## Environment Variables

Create a `.env` file in the project root directory and define:
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

---

## ▶ How to Run the Project

### Install dependencies

```bash
npm install express mongoose dotenv bcryptjs jsonwebtoken cors

node server.js

http://localhost:3000

Authentication
```
The system uses JWT-based authentication. Protected endpoints require:
```
Authorization: Bearer <token>
```
## MongoDB Usage Highlights

Embedded documents (order items, product reviews)

Referenced documents (orders → users, products)

Advanced update operators: $set, $inc, $push, $pull

Aggregation pipeline for sales analytics

Compound indexes for performance optimization

## User Roles
| Role      | Permissions                                                         |
| --------- | ------------------------------------------------------------------- |
| **User**  | Browse products, create orders, pay orders, leave reviews           |
| **Admin** | Manage products, manage categories, update orders, moderate reviews |
-----------------------------------------------------