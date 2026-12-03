# RK FoodieHub — Full-Stack Food Delivery Application

An end-to-end full-stack food ordering and delivery web application built with **React.js** and **Spring Boot**, backed by **MySQL** persistence. Designed to simulate a real-world food delivery workflow including dynamic menu browsing, cart management, UPI payment processing, live order tracking, and restaurant order status management.

---

## Tech Stack

- **Frontend:** React.js (Vite), Axios, CSS3
- **Backend:** Java, Spring Boot, Spring Web (REST APIs), Spring Data JPA / Hibernate
- **Database:** MySQL
- **Tools:** VS Code, Eclipse IDE, MySQL Workbench, Git & GitHub

---

## Key Features

- **Dynamic Food Menu & Search:** Browse categorized dishes (Veg / Non-Veg filtering, search bar) fetched dynamically from MySQL via Spring Boot REST APIs.
- **Interactive Cart & Checkout:** Real-time cart item quantity updates, automatic bill calculation, and delivery address selection.
- **UPI Payment Simulation & Order Persistence:** End-to-end checkout flow that generates payment IDs, verifies order payloads, and persists orders with itemized line items in MySQL.
- **Live Order Tracking (`My Orders`):** Instant order history display showing payment status (`PAID`), order status (`PLACED`, `PREPARING`, `DELIVERED`), and itemized breakdown.
- **Restaurant Admin Dashboard:** Dedicated view to manage incoming orders and update live delivery statuses.
- **Cross-Device Local Network Support:** Dynamic frontend API host detection (`window.location.hostname`) with CORS enabled for seamless testing across desktop and mobile browsers.

---

## Project Structure

```text
RK FoodieHub/
├── rk-foodiehub-backend/     # Spring Boot REST API, JPA Entities, Repositories & Controllers
├── rk-foodiehub-frontend/    # React.js (Vite) UI components, Cart & API services
├── .gitignore
└── README.md
```
