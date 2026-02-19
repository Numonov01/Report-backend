# Report Management System Backend

Tech stack:

- Node.js
- TypeScript
- Express.js
- JSON file storage
- JWT Authentication

## 1) Project structure

```bash
src/
  controllers/
  routes/
  middlewares/
  services/
  utils/
  types/
  index.ts
data/
  db.json
```

## 2) Setup (step-by-step)

1. Install packages:

```bash
npm install
```

2. Create `.env` from `.env.example`:

```bash
copy .env.example .env
```

3. `.env` ichida kamida `JWT_SECRET` qiymatini kiriting.

4. Start in dev mode:

```bash
npm run dev
```

Server default URL: `http://localhost:4000`

## 3) Database models

### User

- id
- fullName
- password (hashed)
- role (`admin | manager | boss | worker`)
- email
- status
- phone
- workPlace
- about
- avatarUrl
- createdAt

### Report

- id
- objectName
- clientName
- reportNumber
- position
- status
- phone
- note
- agreedPayment
- paidAmount
- debt
- dueDate
- paymentType
- userId
- createdAt

## 4) API endpoints

### Auth

- `POST /auth/login`

Request body:

```json
{
  "identifier": "admin@gmail.com",
  "password": "Admin123!"
}
```

Response:

```json
{
  "token": "<JWT_TOKEN>",
  "user": {
    "id": 1,
    "fullName": "System Admin",
    "role": "admin",
    "phone": "+998900000001",
    "email": "admin@gmail.com",
    "status": true,
    "createdAt": "2026-02-19T00:00:00.000Z"
  }
}
```

### Users (admin only)

- `GET /users`
- `POST /users`
- `PUT /users/:id`
- `DELETE /users/:id`

Headers:

```bash
Authorization: Bearer <JWT_TOKEN>
```

Create user body example:

```json
{
  "fullName": "Ali Valiyev",
  "password": "Ali12345!",
  "role": "manager",
  "email": "ali@gmail.com",
  "status": true,
  "phone": "+998901112233",
  "workPlace": "Toshkent ofis"
}
```

### Account (authorized user)

- `GET /account/me`
- `PUT /account/me`
- `PUT /account/password`
- `POST /account/avatar` (form-data, field: `avatar`)
- `DELETE /account/avatar`

Password update body example:

```json
{
  "currentPassword": "Old12345!",
  "newPassword": "New12345!",
  "confirmPassword": "New12345!"
}
```

### Reports (protected)

- `GET /reports`
- `POST /reports`
- `PUT /reports/:id`
- `DELETE /reports/:id`

Create report body example:

```json
{
  "objectName": "Object A",
  "clientName": "Client X",
  "reportNumber": "RPT-1001",
  "position": "Muhandis",
  "status": "active",
  "phone": "+998901234567",
  "note": "Kelishilgan",
  "agreedPayment": 500000,
  "paidAmount": 200000,
  "dueDate": "2026-03-10",
  "paymentType": "cash"
}
```

## 5) Security

- Passwords are hashed with `bcrypt`
- JWT token is verified in `authMiddleware`
- Role-based access is implemented via `roleMiddleware`

## 6) Useful scripts

- `npm run dev` - run dev server
- `npm run build` - compile TypeScript
- `npm run start` - run compiled app

## 7) JSON storage

- Ma'lumotlar `data/db.json` fayliga saqlanadi.
- Agar `data/db.json` bo'sh yoki mavjud bo'lmasa, server avtomatik default userlar yaratadi:
  - `admin@gmail.com / Admin123!`
  - `user@gmail.com / User123!`
