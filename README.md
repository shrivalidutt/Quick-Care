# 🏥 QuickCare

**Real-Time Community Issue Reporting & Resolution Platform**

QuickCare is a full-stack MERN application that enables citizens to report local infrastructure and safety issues in real time. Reports are geo-tagged, categorized, and immediately visible to community administrators who can track progress and push live status updates.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| UI | Tailwind CSS + shadcn/ui |
| Map | Leaflet.js + OpenStreetMap |
| State | React Query + Zustand |
| Real-time | Socket.IO |
| API | Node.js + Express |
| Database | MongoDB (local or Atlas) |
| File Storage | Cloudinary |
| Geocoding | OpenCage API |

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local install or Atlas account)

### Setup

```bash
# 1. Clone and install
npm run install:all

# 2. Configure environment
cp .env.example server/.env
# Edit server/.env with your keys

# 3. Seed database (optional)
npm run seed

# 4. Start development
npm run dev
```

The client runs on `http://localhost:5173` and the server on `http://localhost:5000`.

## Demo Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@quickcare.com | Admin@123 |
| Citizen | priya@example.com | User@123 |
