# Intelligent Food Rescue, Resource Optimization & Sustainable Redistribution Platform

🌐 **Live Website:** **[https://pavan-java-capstone.onrender.com](https://pavan-java-capstone.onrender.com)**  
📘 **Live Swagger API Docs:** **[https://pavan-java-capstone.onrender.com/swagger-ui.html](https://pavan-java-capstone.onrender.com/swagger-ui.html)**  
*(Note: Hosted on Render free tier — first request after 15 minutes of inactivity may take ~30–50 seconds to wake up.)*

A full-stack, enterprise-grade humanitarian logistics and food waste mitigation platform. Built with **Java 21**, **Spring Boot 3**, **MySQL**, **Spring Data JPA**, **Spring Security & JWT**, and **React (Vite + Tailwind CSS)**.

Designed for university capstone demonstrations, technical evaluations, research presentations, and real-world deployment.

---

## 🌟 Key Architecture & Capabilities

### 1. Module 1: Role-Based User & Food Lifecycle Management
- **Four Distinct Roles:**
  - 🏨 **Donor:** Restaurants, banquet halls, hotels, supermarkets, catering services.
  - 🤝 **NGO / Shelter:** Orphanages, old-age homes, community care centers, emergency kitchens.
  - 🚴 **Volunteer:** Humanitarian transit agents, green youth brigades.
  - 🛡️ **Administrator:** Platform monitoring, organization compliance verification, ESG analytics.
- **Expiry Countdown & Safety Engine:** Automatically tracks safe consumption deadlines and transitions expired food to `EXPIRED` status via background scheduled tasks, guaranteeing zero distribution of unsafe food.
- **FSSAI Food Safety Protocols:** Mandatory hygiene and temperature checklist verification before listing.
- **Verifiable Digital Certificates:** Real-time generation of downloadable ESG impact and food rescue certificates.

### 2. Module 2: Intelligent Resource Optimization Algorithms (Java 21)
- **Multi-Factor Weighted NGO Matching:**
  $$\text{Priority Score} = (0.40 \times \text{Urgency}) + (0.30 \times \text{Proximity}) + (0.20 \times \text{Quantity Compatibility}) + (0.10 \times \text{Waiting Time})$$
  - Computes exact great-circle distance via the **Haversine formula**.
  - All factors normalized between $0$ and $100$ with strict dietary/vegetarian and safe temperature constraints.
- **Greedy Multi-NGO Allocation:**
  - Automatically splits large donations across multiple shelters to maximize total rescued food volume.
  - Database transactions (`Repeatable Read`) prevent concurrent over-allocation or duplicate distribution.
- **Expiry Priority Queue:**
  - Orders available inventory through Java `PriorityQueue<FoodDonation>` prioritized by safe deadline.
- **Dijkstra & OSRM Routing:**
  - Shortest path graph demonstration through urban transit hubs.
  - Turn-by-turn distance and travel time calculation.
- **Demand Forecasting:**
  - Weighted moving averages predicting area-wise requirements across geographical zones (e.g., Chennai, India). Includes insufficient-data safeguards.
- **Empirical Benchmarking:**
  - Comparative analysis of traditional manual/phone-based allocation vs. the Antigravity intelligent engine.

### 3. Module 3: Administration, Sustainability & ESG Metrics
- Avoided carbon emissions calculated using FAO / WRAP standard multipliers ($1\text{ kg food waste avoided} \approx 2.5\text{ kg CO}_2\text{e}$).
- Virtual water conservation statistics ($1\text{ kg} \approx 1,000\text{ Liters}$).
- Geographic demand hotspots and interactive trends.
- Automated CSV audit log and printable PDF report exports.

---

## 🚀 Quick Start Guide

### Demo Credentials
All demonstration accounts are seeded and ready to use:

| Role | Email | Password | Organization |
|---|---|---|---|
| **Donor** | `donor@foodrescue.org` | `Password@123` | ITC Grand Chola Luxury Dining |
| **NGO** | `ngo@foodrescue.org` | `Password@123` | Anbu Seva Trust & Care Foundation |
| **Volunteer** | `volunteer@foodrescue.org` | `Password@123` | Green Earth Youth Responders |
| **Admin** | `admin@foodrescue.org` | `Password@123` | TN Food Safety Mission |

---

### Running the Application

#### Option A: Running via Maven & Vite (Local Development)

1. **Start the Backend:**
   ```bash
   cd backend
   ../tools/apache-maven-3.9.6/bin/mvn spring-boot:run
   ```
   *The backend starts on `http://localhost:8080` with Swagger UI at `http://localhost:8080/swagger-ui.html`.*

2. **Start the Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```
   *The application UI will open at `http://localhost:5173`.*

#### Option B: Launching with Docker Compose
```bash
cd docker
docker-compose up --build
```

#### Option C: Deploy as a Live Public Website (1-Click Render Blueprint)
This repository includes a root `Dockerfile` and `render.yaml` configured to build the React frontend and Java Spring Boot backend into a single live web service:
1. Click **[Deploy to Render](https://render.com/deploy?repo=https://github.com/roopesh200626/pavan-java-capstone)** (or open Render Dashboard → **New +** → **Blueprint** and connect `https://github.com/roopesh200626/pavan-java-capstone`).
2. Render automatically reads `render.yaml`, builds the Docker image, and publishes your live HTTPS website URL (e.g. `https://pavan-java-capstone.onrender.com`).

---

## 🧪 Automated Testing
Run the comprehensive test suite verifying the algorithms:
```bash
cd backend
../tools/apache-maven-3.9.6/bin/mvn test
```
Verifies:
- `AlgorithmUnitTests.testIntelligentNgoMatching`
- `AlgorithmUnitTests.testGreedyAllocationSplitting`
- `AlgorithmUnitTests.testExpiryPriorityManagement`
- `AlgorithmUnitTests.testDijkstraRouting`

---

## 🏛️ Project Directory Structure
```
pavan java/
├── backend/
│   ├── src/main/java/com/foodrescue/
│   │   ├── algorithm/        # Intelligent Matcher, Greedy Allocator, Dijkstra, Forecaster
│   │   ├── config/           # OpenAPI, Security, WebSocket, DataSeeder
│   │   ├── controller/       # REST API Endpoints
│   │   ├── dto/              # Request / Response Schemas
│   │   ├── entity/           # JPA Entities (User, Donation, Request, Allocation, etc.)
│   │   ├── enums/            # Roles, Statuses, Categories
│   │   ├── repository/       # Spring Data Repositories
│   │   ├── security/         # JWT Provider, Auth Filters
│   │   ├── service/          # Business Logic & Lifecycle Services
│   │   └── util/             # Haversine, QR Code (ZXing), OTP
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/       # Navbar, UI widgets
│   │   ├── context/          # Auth & Dark Theme state
│   │   ├── pages/            # Landing, Login, Register, 4 Dashboards
│   │   └── services/         # API HTTP Client
│   ├── package.json
│   └── vite.config.js
├── docker/
│   ├── Dockerfile
│   └── docker-compose.yml
└── README.md
```
