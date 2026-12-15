
# Eye Sight 🕶️

A premium sunglasses e-commerce website developed using React, Redux Toolkit, and JSON Server.

Eye Sight provides users with a modern shopping experience where they can browse sunglasses, view product details, manage their cart and wishlist, complete checkout, and track their orders.

## Features

### Product Management
- Fetch products from JSON Server.
- Browse the sunglasses collection.
- Search products by name.
- Filter sunglasses by style (Casual, Classic, Sport, Fashion, Vintage) and price range.
- Sort products by price.
- Product pagination.
- View detailed product information.
- Display product stock availability.

### Authentication
- User registration and login.
- Prevent duplicate email registration.
- Persist user login information.
- Logout functionality.
- Display logged-in user information.
- Protected routes for authenticated users.

### Shopping Cart
- Add products to cart.
- Increase and decrease product quantities.
- Remove products from cart.
- Calculate total price.
- Validate available product stock.
- Maintain user-specific cart data.

### Wishlist
- Add products to wishlist.
- Remove products from wishlist.
- Move wishlist products to cart.
- Display an empty wishlist state.

### Checkout and Orders
- Display order summary.
- Enter delivery information.
- Place orders through JSON Server.
- Clear cart after successful order placement.
- View order history.
- User dashboard.

### Additional Features
- Customer product reviews.
- Toast notifications.
- Loading and empty states.
- Responsive design for desktop and mobile.

## Technologies Used

- React
- Vite
- JavaScript
- Tailwind CSS
- Redux Toolkit
- React Redux
- React Router DOM
- Axios
- JSON Server
- React Hot Toast

## Project Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the project folder

```bash
cd ecommerce-project
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root.

Add:

```env
VITE_API_URL=http://localhost:3000
```

The project also includes a `.env.example` file as a template.

### 5. Start JSON Server

Open a terminal in the project folder and run:

```bash
npx json-server db.json --port 3000
```

JSON Server will provide the backend API at:

```text
http://localhost:3000
```

### 6. Start the React application

Open another terminal in the project folder and run:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## API Endpoints

The project uses JSON Server to simulate REST API resources.

| Resource | Purpose |
|---|---|
| `/products` | Product information |
| `/users` | User information and authentication |
| `/orders` | Customer orders |
| `/reviews` | Product reviews |
| `/carts` | User-specific cart records |
| `/wishlists` | User-specific wishlist records |

The application communicates with the backend through Axios services.

Available service operations include fetching, creating, updating, and deleting records where implemented.

## Project Structure

```text
ecommerce-project/
│
├── public/
│   └── images/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── Footer.jsx
│   │   ├── Hero.jsx
│   │   └── Navbar.jsx
│   │
│   ├── pages/
│   │   ├── Cart.jsx
│   │   ├── Checkout.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   ├── Orders.jsx
│   │   ├── ProductDetails.jsx
│   │   ├── Register.jsx
│   │   └── Wishlist.jsx
│   │
│   ├── redux/
│   │   ├── slice/
│   │   │   ├── authSlice.js
│   │   │   ├── cartSlice.js
│   │   │   ├── orderSlice.js
│   │   │   ├── productSlice.js
│   │   │   └── wishlistSlice.js
│   │   │
│   │   └── store.js
│   │
│   ├── routes/
│   │   └── ProtectedRoute.jsx
│   │
│   ├── services/
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── orderService.js
│   │   └── productService.js
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── .env
├── .env.example
├── .gitignore
├── db.json
├── index.html
├── package.json
└── README.md
```

## State Management

Redux Toolkit is used to manage shared application state.

The Redux store contains the following slices:

- **authSlice:** Manages authentication and user information.
- **productSlice:** Manages product information and fetching status.
- **cartSlice:** Manages shopping cart items and quantities.
- **wishlistSlice:** Manages wishlist products.
- **orderSlice:** Manages order information.

Cart and wishlist records are stored per user through JSON Server and their shared UI state is managed by Redux Toolkit.

## Database

JSON Server acts as the mock REST API backend.

The `db.json` file contains:

- Products
- Users
- Orders
- Reviews

Axios services handle communication between the React application and JSON Server.

## Brand Identity

**Brand Name:** Eye Sight

**Design Style:** Premium and Luxury

**Color Palette:**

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

Developed as a React e-commerce project using React, Redux Toolkit, and JSON Server.
