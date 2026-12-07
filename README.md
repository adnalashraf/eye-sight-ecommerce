
# Eye Sight 👓

A premium eyewear e-commerce website built with React. Shop stylish eyeglasses and sunglasses through a clean, modern shopping experience.

## Features

- Premium homepage and responsive design
- Browse eyeglasses and sunglasses
- Product search, filtering and sorting
- Product details and customer reviews
- Add to cart and manage quantities
- Wishlist management
- User registration and login
- Protected dashboard
- Checkout and order placement
- Order history
- Responsive layout for mobile and desktop

## Technologies Used

- React
- Vite
- Tailwind CSS
- Redux Toolkit
- React Router DOM
- Axios
- JSON Server
- JavaScript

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

### 4. Create the database

Copy the example database:

**Windows PowerShell:**

```powershell
Copy-Item db.example.json db.json
```

**Mac / Linux:**

```bash
cp db.example.json db.json
```

### 5. Start JSON Server

Open a terminal and run:

```bash
npx json-server --watch db.json --port 3000
```

The backend API will run at:

```text
http://localhost:3000
```

### 6. Start the React application

Open another terminal in the project folder and run:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Project Structure

```text
ecommerce-project/
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── redux/
│   ├── services/
│   ├── App.jsx
│   └── main.jsx
├── db.example.json
├── .gitignore
├── index.html
├── package.json
└── README.md
```

## Database

This project uses JSON Server as a mock backend.

The example database contains sample products. Users, orders and reviews start as empty collections. You can create your own account and add data while running the application.

The actual `db.json` file is excluded from Git to protect local data.

## Brand Identity

**Brand:** Eye Sight

**Style:** Premium and Luxury

**Colors:** White and Blue

## Developer

Developed as a frontend e-commerce project using React and modern web technologies.
