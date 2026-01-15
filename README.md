# Finance Tracker

A beautiful, full-featured personal finance tracking application built with React, Node.js, Express, and MySQL.

## Features

- 📊 **Dashboard** - Overview of your financial health with charts and insights
- 💰 **Transactions** - Track income and expenses
- 🔄 **Recurring Transactions** - Manage bills and recurring payments
- 📈 **Investments** - Monitor your investment portfolio
- 🎯 **Savings Goals** - Set and track financial goals
- 💳 **Budgets** - Create and monitor category budgets
- 🏷️ **Categories** - Customize transaction categories
- 🤖 **AI Financial Advisor** - Get personalized financial recommendations (optional)
- 🌓 **Dark Mode** - Beautiful light and dark themes
- 📱 **Responsive Design** - Works on desktop and mobile

## Tech Stack

### Frontend
- React 18
- Vite
- TailwindCSS
- Framer Motion (animations)
- Recharts (data visualization)
- TanStack Query (data fetching)
- Radix UI (accessible components)

### Backend
- Node.js
- Express
- MySQL
- OpenAI API (optional)

## Prerequisites

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MySQL** (v8 or higher)

### Installing MySQL

**macOS:**
```bash
brew install mysql
brew services start mysql
```

**Windows:**
Download and install from [MySQL Downloads](https://dev.mysql.com/downloads/installer/)

## Setup Instructions

### 1. Clone/Navigate to Project
```bash
cd "/Users/vitorhugo/Documents/FINANCE TRACKER"
```

### 2. Set up MySQL Database
```bash
# Create the database
mysql -u root -e "CREATE DATABASE finance_tracker;"

# If you have a password for MySQL root user:
mysql -u root -p -e "CREATE DATABASE finance_tracker;"
```

### 3. Configure Backend Environment
```bash
cd server
cp .env.example .env
```

Edit `server/.env` and configure your database credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=finance_tracker
PORT=3000

# Optional: Add OpenAI API key for AI features
OPENAI_API_KEY=
```

### 4. Install Backend Dependencies
```bash
# From the server directory
npm install
```

### 5. Initialize Database Schema
```bash
npm run init-db
```

### 6. Install Frontend Dependencies
```bash
# Go back to project root
cd ..
npm install
```

## Running the Application

You'll need **two terminal windows**:

### Terminal 1: Start Backend Server
```bash
cd server
npm run dev
```
Server will run on `http://localhost:3000`

### Terminal 2: Start Frontend
```bash
# From project root
npm run dev
```
Frontend will run on `http://localhost:5173`

Open your browser to `http://localhost:5173` and start tracking your finances! 🎉

## Optional: Enable AI Financial Advisor

1. Get an OpenAI API key from [platform.openai.com](https://platform.openai.com/api-keys)
2. Add it to `server/.env`:
   ```env
   OPENAI_API_KEY=sk-your-api-key-here
   ```
3. Restart the backend server

The AI advisor will now provide personalized financial recommendations based on your spending patterns!

## Project Structure

```
FINANCE TRACKER/
├── server/                 # Backend API
│   ├── src/
│   │   ├── app.js         # Express app
│   │   ├── database/      # Database connection & schema
│   │   └── routes/        # API endpoints
│   └── package.json
├── src/                    # Frontend React app
│   ├── Components/        # Reusable UI components
│   ├── Pages/             # Page components
│   ├── api/               # API client
│   ├── lib/               # Utilities
│   └── main.jsx           # App entry point
├── package.json
└── vite.config.js
```

## API Endpoints

- `GET /api/transactions` - List all transactions
- `POST /api/transactions` - Create transaction
- `GET /api/budgets` - List budgets
- `GET /api/goals` - List savings goals
- `GET /api/investments` - List investments
- `GET /api/recurring` - List recurring transactions
- `GET /api/categories` - List categories
- `POST /api/ai/recommendations` - Get AI financial advice

## Building for Production

```bash
# Build frontend
npm run build

# The built files will be in the dist/ directory
# You can serve them with any static file server
```

## Troubleshooting

### MySQL Connection Error
- Make sure MySQL is running: `brew services list` (macOS) or check Services (Windows)
- Verify database exists: `mysql -u root -e "SHOW DATABASES;"`
- Check credentials in `server/.env`

### Port Already in Use
- Backend (3000): Change `PORT` in `server/.env`
- Frontend (5173): Change port in `vite.config.js`

### AI Recommendations Not Working
- This is normal if you haven't added an OpenAI API key
- The app works perfectly without AI features
- Add `OPENAI_API_KEY` to enable

## License

MIT

## Support

For issues or questions, please check the troubleshooting section above.

---

**Enjoy tracking your finances!** 💰📊
