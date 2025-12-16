# Pinnacle Analytics

A modern analytics dashboard for Pinnacle888 API users. Track your betting volume, monitor turnover requirements, and analyze your P&L in real-time.

This tool is essential for Pinnacle888 API users to always stay on top of their monthly volume requirements and avoid unexpected charges.

## Screenshots

![Dashboard](docs/screenshots/dashboard.png)
*Main dashboard with balance, P&L, and billing period tracking*

![Bets List](docs/screenshots/bets.png)
*Detailed bet history with filtering options*


## Features

- **Real-time Balance Monitoring**: View your current balance with visual warnings when approaching minimum thresholds
- **P&L Tracking**: Daily and weekly profit/loss summaries
- **Billing Period Analytics**: Track turnover progress against the $50,000 monthly requirement
- **Bet History**: Detailed list of all bets with win/loss information in USDT
- **Arbitrage Estimates**: Discreet cost estimates for internal and external arbitrage strategies
- **Dark Theme**: Clean, modern interface inspired by GitHub and Coolify

## Need Help?

If you don't have an API key or you need assistance or special features, please contact:

- **Telegram**: [@iliyasone](https://t.me/iliyasone)
- **Email**: [iliyas.dzabbarov@gmail.com](mailto:iliyas.dzabbarov@gmail.com)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Pinnacle API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/iliyasone/pinnacle-analytics-app.git
cd pinnacle-analytics-app
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file with your configuration:
```env
BACKEND_URL=your_backend_url
API_KEY=your_api_key  # Optional, for testing
```

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Deployment

Deploy to Vercel with the following environment variable:
- `BACKEND_URL`: Your Pinnacle Analytics backend URL

## Backend

This frontend connects to the Pinnacle Analytics API backend. See the backend repository for more information:

[https://github.com/iliyasone/pi](https://github.com/iliyasone/pi)

