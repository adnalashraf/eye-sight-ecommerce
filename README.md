
# Eye Sight 👓

A premium eyewear e-commerce website built with React. Eye Sight provides a modern shopping experience for eyeglasses and sunglasses, with product browsing, wishlist, cart, checkout, and order management.

## Features

- Premium homepage and responsive design
- Browse eyeglasses and sunglasses
- Product search, category filtering and price sorting
- Product details and customer reviews
- Product pagination
- Add to cart and manage quantities
- Wishlist management
- User registration and login
- Persistent user authentication
- Protected routes
- User dashboard
- Checkout and order placement
- Order history
- Toast notifications
- Responsive layout for mobile and desktop

## Technologies Used

- React
- Vite
- JavaScript
- Tailwind CSS
- Redux Toolkit
- React Router DOM
- Axios
- JSON Server
- React Hot Toast

## Project Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the project folder

```bash
cd ecommerce-project
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root.

Add the following:

```env
VITE_API_URL=http://localhost:3000
```

The `.env.example` file is provided as a template.

### 5. Start JSON Server

Open a terminal in the project folder and run:

```bash
npx json-server db.json --port 3000
```

The backend API will run at:

http://localhost:3000

### 6. Start the React application

Open another terminal in the project folder and run:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Available API Endpoints

| Endpoint | Description |
|---|---|
| GET /products | Fetch all products |
| GET /products/:id | Fetch a product by ID |
| GET /users | Fetch users |
| POST /users | Register a user |
| GET /orders | Fetch orders |
| POST /orders | Place an order |

Additional update and delete operations are implemented in the service layer where applicable.

## Project Structure

```text
ecommerce-project/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── redux/
│   │   ├── slice/
│   │   └── store.js
│   ├── services/
│   │   ├── api.js
│   │   ├── productService.js
│   │   ├── userService.js
│   │   └── orderService.js
│   ├── App.jsx
│   └── main.jsx
├── .env
├── .env.example
├── .gitignore
├── db.json
├── index.html
├── package.json
└── README.md
```

## Database

This project uses JSON Server as a mock REST API backend.

The database contains resources such as:

- Products
- Users
- Orders
- Reviews

All application data interactions are handled through API services using Axios.

## Brand Identity

**Brand:** Eye Sight

**Style:** Premium and Luxury

**Primary Colors:**
- Emerald: `#0F3D33`
- Deep Emerald: `#0A2B24`
- Antique Gold: `#C9A961`
- Ivory: `#F6F3EA`

## Available Scripts

### Start development server

```bash
npm run dev
```

### Build production version

```bash
npm run build
```

### Run ESLint

```bash
npm run lint
```

## Developer

Developed as a frontend e-commerce project using React, Redux Toolkit, and JSON Server.
