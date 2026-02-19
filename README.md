# ₿ CryptoTrack - Real-Time Cryptocurrency Tracker

A professional, responsive cryptocurrency price tracker built with vanilla HTML, CSS, and JavaScript. Features real-time price updates, multiple currency support, favorites, and a clean modern interface.

## ✨ Features

### Core Features
- **Real-Time Price Updates**: Automatic refresh every 30 seconds using CoinGecko API
- **Top 50 Cryptocurrencies**: Display Bitcoin, Ethereum, and 48 other popular coins
- **Live Price Data**:
  - Current price in selected currency
  - 24-hour price change percentage
  - Market capitalization
  - 24-hour trading volume
  - 24-hour high/low prices
- **Search Functionality**: Search cryptocurrencies by name or symbol
- **Detailed Crypto View**: Click any coin for comprehensive details including:
  - Market cap rank
  - Circulating supply
  - All-time high/low
  - Additional market data
- **Error Handling**: User-friendly error messages with retry option

### Bonus Features Implemented
- ✅ **Multi-Currency Support**: USD, EUR, GBP, JPY, INR with proper symbols
- ✅ **Auto-Refresh**: Prices update automatically every 30 seconds
- ✅ **Sparkline Charts**: 7-day price trend visualization for each coin
- ✅ **Favorites System**: Save favorite cryptocurrencies with localStorage persistence
- ✅ **Dark/Light Mode**: Theme toggle with localStorage persistence
- ✅ **Global Market Stats**: Total market cap, 24h volume, BTC dominance
- ✅ **Filter Tabs**: All Coins, Favorites, Top Gainers, Top Losers
- ✅ **Manual Refresh**: Force refresh with animated button
- ✅ **Last Updated Timestamp**: Shows when data was last fetched
- ✅ **Responsive Design**: Optimized for desktop, tablet, and mobile

## 🎨 Design Highlights

- **Modern Crypto-Themed UI**: Professional design with gradient accents
- **Color-Coded Changes**: Green for gains, red for losses
- **Smooth Animations**: Card hover effects, loading spinners, transitions
- **Card Layout**: Clean card-based design for easy scanning
- **Mobile-First**: Fully responsive with hamburger menu
- **Visual Feedback**: Toast notifications for user actions

## 📁 Project Structure

```
crypto-tracker/
│
├── index.html          # Main HTML structure
├── style.css           # Complete styling with dark mode
├── script.js           # API integration and functionality
└── README.md           # Project documentation
```

## 🚀 How to Run

### Method 1: Direct File Opening
1. Download or clone the project folder
2. Navigate to the `crypto-tracker` folder
3. Double-click `index.html` to open in your default browser

### Method 2: Using VS Code Live Server
1. Open the `crypto-tracker` folder in VS Code
2. Install the "Live Server" extension if not already installed
3. Right-click on `index.html` and select "Open with Live Server"
4. The app will open at `http://localhost:5500` (or similar)

### Method 3: Using Python HTTP Server
```bash
cd crypto-tracker
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser

## 🔑 API Information

This project uses the **CoinGecko API** (Free tier):
- **API Endpoint**: https://api.coingecko.com/api/v3
- **No API Key Required**: Free tier doesn't require authentication
- **Rate Limits**: 10-50 calls/minute (sufficient for this app)
- **Data Freshness**: Real-time market data

### API Endpoints Used:
1. `/coins/markets` - Get market data for top cryptocurrencies
2. `/coins/{id}` - Get detailed data for specific cryptocurrency
3. `/global` - Get global cryptocurrency market statistics

## 🎯 Usage Guide

### Viewing Cryptocurrencies
- Browse the top 50 cryptocurrencies by market cap
- Each card shows: icon, name, symbol, current price, 24h change, market cap, volume, high/low, and 7-day sparkline
- Click any card to view detailed information in a modal

### Search
- Use the search bar to find specific cryptocurrencies
- Search works by coin name or symbol (e.g., "Bitcoin" or "BTC")
- Results update in real-time as you type

### Currency Conversion
- Select your preferred currency from the dropdown (USD, EUR, GBP, JPY, INR)
- All prices automatically convert to selected currency
- Currency preference is saved in localStorage

### Favorites
- Click the star icon (☆) on any card to add to favorites
- Filled star (⭐) indicates a favorite
- Click "Favorites" tab to view only your favorite coins
- Favorites are saved in localStorage

### Filter Tabs
- **All Coins**: View all top 50 cryptocurrencies
- **Favorites**: View only your saved favorites
- **Top Gainers**: See coins with highest 24h gains
- **Top Losers**: See coins with biggest 24h losses

### Auto-Refresh
- Prices automatically update every 30 seconds
- "Last Updated" timestamp shows when data was fetched
- Click the refresh button (🔄) to manually update

### Dark Mode
- Click the moon/sun icon (🌙/☀️) to toggle theme
- Theme preference is saved and persists across sessions

### Mobile Experience
- Click hamburger menu (☰) for mobile navigation
- Access search and currency selector from mobile menu
- Fully responsive cards adapt to screen size

## 📊 Global Market Statistics

The stats bar displays:
- **Total Market Cap**: Combined value of all cryptocurrencies
- **24h Volume**: Total trading volume in last 24 hours
- **BTC Dominance**: Bitcoin's percentage of total market cap
- **Last Updated**: Timestamp of last data fetch

## 🛠️ Technical Details

### Technologies Used
- **HTML5**: Semantic markup
- **CSS3**: Grid, Flexbox, CSS Variables, Animations
- **JavaScript (ES6+)**: Async/await, Fetch API, localStorage
- **CoinGecko API**: Real-time cryptocurrency data
- **SVG**: Sparkline chart generation

### Key JavaScript Features
- Async API calls with error handling
- Efficient DOM updates
- State management for filters and favorites
- Auto-refresh with setInterval
- localStorage for persistence
- Dynamic SVG sparkline generation
- Real-time search filtering

### CSS Highlights
- CSS Custom Properties for theming
- Grid and Flexbox layouts
- Smooth transitions and animations
- Dark mode support
- Mobile-first responsive design
- Color-coded price changes

## 🎨 Color Scheme

### Light Mode
- Background: #f8f9fa
- Cards: #ffffff
- Primary: #f7931a (Bitcoin Orange)
- Secondary: #627eea (Ethereum Blue)
- Success: #16c784 (Green)
- Danger: #ea3943 (Red)

### Dark Mode
- Background: #0d1117
- Cards: #161b22
- Same accent colors for consistency

## 📱 Responsive Breakpoints

- **Desktop**: > 768px (Full layout with all features)
- **Tablet**: 481px - 768px (Adjusted grid, hidden desktop search)
- **Mobile**: ≤ 480px (Single column, hamburger menu)

## ⚡ Performance Optimizations

- Efficient DOM updates (only re-render when needed)
- Debounced search input
- Lazy loading of detailed crypto data
- Minimal API calls (batch requests)
- CSS animations (GPU accelerated)
- SVG sparklines (lightweight)

## 🔧 Customization

### Change Refresh Interval
Edit `REFRESH_INTERVAL` in `script.js`:
```javascript
const REFRESH_INTERVAL = 30000; // milliseconds (30 seconds)
```

### Change Number of Coins
Edit `TOP_COINS` in `script.js`:
```javascript
const TOP_COINS = 50; // number of coins to fetch
```

### Add More Currencies
Add to `currencySymbols` object in `script.js` and update HTML selects:
```javascript
const currencySymbols = {
    usd: '$',
    eur: '€',
    cad: 'C$', // Add new currency
    // ...
};
```

## 🌟 Future Enhancements

Potential features to add:
- Price alerts and notifications
- Portfolio tracking
- Historical price charts (Chart.js integration)
- News feed integration
- Price predictions
- Comparison tool
- Export data to CSV
- Social sentiment analysis
- Multiple watchlists

## 🐛 Troubleshooting

### API Rate Limit Exceeded
- Wait a few minutes before refreshing
- Increase `REFRESH_INTERVAL` to reduce API calls

### Prices Not Updating
- Check internet connection
- Verify CoinGecko API status
- Check browser console for errors
- Try manual refresh button

### Images Not Loading
- Check internet connection
- CoinGecko CDN may be temporarily down
- Clear browser cache

## 📄 API Attribution

Data provided by [CoinGecko API](https://www.coingecko.com/en/api)

## 📝 Browser Compatibility

Tested and working on:
- ✅ Google Chrome (latest)
- ✅ Mozilla Firefox (latest)
- ✅ Microsoft Edge (latest)
- ✅ Safari (latest)

## 🔒 Privacy

- No user data is collected or transmitted
- Favorites and theme preferences stored locally only
- All API calls are read-only
- No cookies used

## 📄 License

This project is open source and available for educational purposes.

---

**Built with ❤️ using HTML, CSS, JavaScript, and CoinGecko API**

## 🎥 Demo Features

### Screenshots to Capture:
1. **Homepage**: Full crypto grid with price cards
2. **Dark Mode**: Toggle to show dark theme
3. **Search**: Search functionality in action
4. **Crypto Detail Modal**: Detailed view of a cryptocurrency
5. **Favorites**: Favorites tab with saved coins
6. **Top Gainers/Losers**: Filter tabs in action
7. **Mobile View**: Responsive design on mobile
8. **Currency Conversion**: Different currency selected
9. **Auto-Refresh**: Prices updating in real-time
10. **Global Stats**: Market statistics bar

### GIF Demo Ideas:
- Searching for a cryptocurrency
- Adding/removing favorites
- Switching between filter tabs
- Theme toggle animation
- Price updates with auto-refresh
- Opening crypto detail modal
- Currency conversion
