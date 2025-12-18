# AssetVerse - Backend API

Backend server for AssetVerse - Corporate Asset Management System

## Live Frontend
[https://your-vercel-link.vercel.app](https://your-vercel-link.vercel.app) (Deploy করার পর link দিবি)

## Project Overview

This is the backend API for AssetVerse, a B2B HR & Asset Management web application. It handles:
- User authentication (Firebase Admin SDK)
- Asset management (add, request, approve, return)
- Employee affiliation
- Subscription package upgrade via Stripe
- Payment history
- Return process (optional feature)

### Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose
- **Authentication**: Firebase Admin SDK
- **Payment**: Stripe
- **Deployment**: Render.com

### API Endpoints

#### Auth
- `POST /api/auth/login` - Login with Firebase idToken (handles register + login)

#### Assets
- `GET /api/assets` - Get all assets
- `POST /api/assets` - Add new asset (HR only)
- `POST /api/assets/return` - Employee return request
- `POST /api/assets/approve-return` - HR approve return
- `POST /api/assets/reject-return` - HR reject return

#### Payment
- `GET /api/payment/packages` - Get subscription packages
- `POST /api/payment/create-checkout-session` - Create Stripe checkout (HR only)
- `POST /api/payment/webhook` - Stripe webhook (update limit + save payment)

#### User
- `GET /api/user/affiliations` - Get employee affiliations
- `PUT /api/user/profile` - Update profile (name, DOB, image)

#### Employee
- `GET /api/employee/list` - Get company employees (HR only)

### Installation & Setup

1. Clone the repository
```bash
git clone https://github.com/your-username/assetverse-server.git
cd assetverse-server