// ===== Configuration =====
const API_BASE = 'https://api.coingecko.com/api/v3';
const REFRESH_INTERVAL = 60000; // 60 seconds
const TOP_COINS = 50;

// ===== State Management =====
let allCryptos = [];
let filteredCryptos = [];
let favorites = JSON.parse(localStorage.getItem('cryptoFavorites')) || [];
let currentCurrency = localStorage.getItem('cryptoCurrency') || 'usd';
let currentFilter = 'all';
let searchQuery = '';
let refreshTimer = null;

// ===== Currency Symbols =====
const currencySymbols = {
    usd: '$',
    eur: '€',
    gbp: '£',
    jpy: '¥',
    inr: '₹'
};

// ===== DOM Elements =====
const cryptoGrid = document.getElementById('cryptoGrid');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');
const searchInput = document.getElementById('searchInput');
const mobileSearchInput = document.getElementById('mobileSearchInput');
const currencySelect = document.getElementById('currencySelect');
const mobileCurrencySelect = document.getElementById('mobileCurrencySelect');
const refreshBtn = document.getElementById('refreshBtn');
const favoritesBtn = document.getElementById('favoritesBtn');
const themeToggle = document.getElementById('themeToggle');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const closeMenu = document.getElementById('closeMenu');
const cryptoModal = document.getElementById('cryptoModal');
const toast = document.getElementById('toast');

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    setupEventListeners();
    currencySelect.value = currentCurrency;
    mobileCurrencySelect.value = currentCurrency;
    fetchCryptoData();
    startAutoRefresh();
});

// ===== Event Listeners =====
function setupEventListeners() {
    // Search
    searchInput.addEventListener('input', handleSearch);
    mobileSearchInput.addEventListener('input', handleMobileSearch);
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('mobileSearchBtn').addEventListener('click', handleMobileSearch);
    
    // Currency
    currencySelect.addEventListener('change', handleCurrencyChange);
    mobileCurrencySelect.addEventListener('change', handleMobileCurrencyChange);
    
    // Controls
    refreshBtn.addEventListener('click', manualRefresh);
    favoritesBtn.addEventListener('click', () => switchFilter('favorites'));
    themeToggle.addEventListener('click', toggleTheme);
    
    // Mobile Menu
    hamburger.addEventListener('click', () => mobileMenu.classList.add('active'));
    closeMenu.addEventListener('click', () => mobileMenu.classList.remove('active'));
    
    // Filter Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            switchFilter(filter);
        });
    });
    
    // Modal
    document.getElementById('closeModal').addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === cryptoModal) closeModal();
    });
}

// ===== Fetch Crypto Data =====
async function fetchCryptoData() {
    try {
        loading.style.display = 'block';
        errorMessage.style.display = 'none';
        cryptoGrid.style.display = 'none';
        
        // Fetch market data with proper error handling
        const marketResponse = await fetch(
            `${API_BASE}/coins/markets?vs_currency=${currentCurrency}&order=market_cap_desc&per_page=${TOP_COINS}&page=1&sparkline=true`,
            {
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                }
            }
        );
        
        if (!marketResponse.ok) {
            throw new Error(`HTTP error! status: ${marketResponse.status}`);
        }
        
        const marketData = await marketResponse.json();
        
        // Fetch global data
        const globalResponse = await fetch(`${API_BASE}/global`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (!globalResponse.ok) {
            throw new Error(`HTTP error! status: ${globalResponse.status}`);
        }
        
        const globalData = await globalResponse.json();
        
        allCryptos = marketData;
        updateGlobalStats(globalData.data);
        applyFilters();
        updateLastUpdated();
        
        loading.style.display = 'none';
        cryptoGrid.style.display = 'grid';
    } catch (error) {
        console.error('Error fetching crypto data:', error);
        console.error('Error details:', error.message);
        loading.style.display = 'none';
        errorMessage.style.display = 'block';
        
        // Show more specific error in console
        if (error.message.includes('Failed to fetch')) {
            console.error('Network error: Check your internet connection or CORS policy');
        }
    }
}

// ===== Update Global Stats =====
function updateGlobalStats(data) {
    const symbol = currencySymbols[currentCurrency];
    document.getElementById('totalMarketCap').textContent = 
        `${symbol}${formatLargeNumber(data.total_market_cap[currentCurrency])}`;
    document.getElementById('totalVolume').textContent = 
        `${symbol}${formatLargeNumber(data.total_volume[currentCurrency])}`;
    document.getElementById('btcDominance').textContent = 
        `${data.market_cap_percentage.btc.toFixed(1)}%`;
}

// ===== Apply Filters =====
function applyFilters() {
    let result = [...allCryptos];
    
    // Search filter
    if (searchQuery) {
        result = result.filter(crypto => 
            crypto.name.toLowerCase().includes(searchQuery) ||
            crypto.symbol.toLowerCase().includes(searchQuery)
        );
    }
    
    // Tab filter
    switch(currentFilter) {
        case 'favorites':
            result = result.filter(crypto => favorites.includes(crypto.id));
            break;
        case 'gainers':
            result = result.filter(crypto => crypto.price_change_percentage_24h > 0)
                           .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)
                           .slice(0, 20);
            break;
        case 'losers':
            result = result.filter(crypto => crypto.price_change_percentage_24h < 0)
                           .sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h)
                           .slice(0, 20);
            break;
    }
    
    filteredCryptos = result;
    renderCryptos();
}

// ===== Render Cryptos =====
function renderCryptos() {
    if (filteredCryptos.length === 0) {
        cryptoGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-secondary);">No cryptocurrencies found</p>';
        return;
    }
    
    cryptoGrid.innerHTML = filteredCryptos.map(crypto => createCryptoCard(crypto)).join('');
}

// ===== Create Crypto Card =====
function createCryptoCard(crypto) {
    const symbol = currencySymbols[currentCurrency];
    const isFavorite = favorites.includes(crypto.id);
    const changeClass = crypto.price_change_percentage_24h >= 0 ? 'positive' : 'negative';
    const changeIcon = crypto.price_change_percentage_24h >= 0 ? '▲' : '▼';
    
    return `
        <div class="crypto-card" onclick="openCryptoDetail('${crypto.id}')">
            <div class="crypto-header">
                <img src="${crypto.image}" alt="${crypto.name}" class="crypto-icon">
                <div class="crypto-info">
                    <div class="crypto-name">${crypto.name}</div>
                    <div class="crypto-symbol">${crypto.symbol}</div>
                </div>
            </div>
            <div class="favorite-icon" onclick="event.stopPropagation(); toggleFavorite('${crypto.id}')">
                ${isFavorite ? '⭐' : '☆'}
            </div>
            <div class="crypto-price">${symbol}${formatNumber(crypto.current_price)}</div>
            <div class="crypto-change ${changeClass}">
                ${changeIcon} ${Math.abs(crypto.price_change_percentage_24h).toFixed(2)}%
            </div>
            <div class="crypto-details">
                <div class="detail-item">
                    <span class="detail-label">Market Cap</span>
                    <span class="detail-value">${symbol}${formatLargeNumber(crypto.market_cap)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Volume 24h</span>
                    <span class="detail-value">${symbol}${formatLargeNumber(crypto.total_volume)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">High 24h</span>
                    <span class="detail-value">${symbol}${formatNumber(crypto.high_24h)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Low 24h</span>
                    <span class="detail-value">${symbol}${formatNumber(crypto.low_24h)}</span>
                </div>
            </div>
            ${crypto.sparkline_in_7d ? createSparkline(crypto.sparkline_in_7d.price, changeClass) : ''}
        </div>
    `;
}

// ===== Create Sparkline =====
function createSparkline(prices, changeClass) {
    if (!prices || prices.length === 0) return '';
    
    const max = Math.max(...prices);
    const min = Math.min(...prices);
    const range = max - min || 1;
    const width = 280;
    const height = 50;
    const padding = 2;
    
    const points = prices.map((price, i) => {
        const x = (i / (prices.length - 1)) * (width - padding * 2) + padding;
        const y = height - padding - ((price - min) / range) * (height - padding * 2);
        return `${x.toFixed(2)},${y.toFixed(2)}`;
    }).join(' ');
    
    const color = changeClass === 'positive' ? '#16c784' : '#ea3943';
    const fillColor = changeClass === 'positive' ? 'rgba(22, 199, 132, 0.1)' : 'rgba(234, 57, 67, 0.1)';
    
    const firstPoint = points.split(' ')[0];
    const lastPoint = points.split(' ')[points.split(' ').length - 1];
    const firstX = firstPoint.split(',')[0];
    const lastX = lastPoint.split(',')[0];
    
    return `
        <svg class="sparkline" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
            <defs>
                <linearGradient id="gradient-${changeClass}" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style="stop-color:${color};stop-opacity:0.3" />
                    <stop offset="100%" style="stop-color:${color};stop-opacity:0" />
                </linearGradient>
            </defs>
            <polygon points="${points} ${lastX},${height} ${firstX},${height}" fill="url(#gradient-${changeClass})" />
            <polyline points="${points}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    `;
}

// ===== Open Crypto Detail =====
async function openCryptoDetail(cryptoId) {
    try {
        cryptoModal.classList.add('active');
        document.getElementById('cryptoDetails').innerHTML = '<div class="loading"><div class="spinner"></div></div>';
        
        const response = await fetch(
            `${API_BASE}/coins/${cryptoId}?localization=false&tickers=false&community_data=false&developer_data=false`,
            {
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                }
            }
        );
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        const symbol = currencySymbols[currentCurrency];
        const changeClass = data.market_data.price_change_percentage_24h >= 0 ? 'positive' : 'negative';
        const changeIcon = data.market_data.price_change_percentage_24h >= 0 ? '▲' : '▼';
        
        document.getElementById('cryptoDetails').innerHTML = `
            <div class="modal-header-content">
                <img src="${data.image.large}" alt="${data.name}" class="modal-crypto-icon">
                <div class="modal-crypto-info">
                    <h2>${data.name} (${data.symbol.toUpperCase()})</h2>
                    <div class="crypto-price">${symbol}${formatNumber(data.market_data.current_price[currentCurrency])}</div>
                    <div class="crypto-change ${changeClass}">
                        ${changeIcon} ${Math.abs(data.market_data.price_change_percentage_24h).toFixed(2)}% (24h)
                    </div>
                </div>
            </div>
            <div class="modal-stats">
                <div class="modal-stat-item">
                    <div class="detail-label">Market Cap Rank</div>
                    <div class="detail-value">#${data.market_cap_rank || 'N/A'}</div>
                </div>
                <div class="modal-stat-item">
                    <div class="detail-label">Market Cap</div>
                    <div class="detail-value">${symbol}${formatLargeNumber(data.market_data.market_cap[currentCurrency])}</div>
                </div>
                <div class="modal-stat-item">
                    <div class="detail-label">24h Volume</div>
                    <div class="detail-value">${symbol}${formatLargeNumber(data.market_data.total_volume[currentCurrency])}</div>
                </div>
                <div class="modal-stat-item">
                    <div class="detail-label">Circulating Supply</div>
                    <div class="detail-value">${formatLargeNumber(data.market_data.circulating_supply)} ${data.symbol.toUpperCase()}</div>
                </div>
                <div class="modal-stat-item">
                    <div class="detail-label">All-Time High</div>
                    <div class="detail-value">${symbol}${formatNumber(data.market_data.ath[currentCurrency])}</div>
                </div>
                <div class="modal-stat-item">
                    <div class="detail-label">All-Time Low</div>
                    <div class="detail-value">${symbol}${formatNumber(data.market_data.atl[currentCurrency])}</div>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error fetching crypto details:', error);
        document.getElementById('cryptoDetails').innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--danger-color);">Failed to load details. Please try again.</p>';
    }
}

// ===== Favorites =====
function toggleFavorite(cryptoId) {
    if (favorites.includes(cryptoId)) {
        favorites = favorites.filter(id => id !== cryptoId);
        showToast('Removed from favorites');
    } else {
        favorites.push(cryptoId);
        showToast('Added to favorites');
    }
    localStorage.setItem('cryptoFavorites', JSON.stringify(favorites));
    renderCryptos();
}

// ===== Search =====
function handleSearch() {
    searchQuery = searchInput.value.toLowerCase();
    applyFilters();
}

function handleMobileSearch() {
    searchQuery = mobileSearchInput.value.toLowerCase();
    searchInput.value = mobileSearchInput.value;
    applyFilters();
    mobileMenu.classList.remove('active');
}

// ===== Currency Change =====
function handleCurrencyChange() {
    currentCurrency = currencySelect.value;
    mobileCurrencySelect.value = currentCurrency;
    localStorage.setItem('cryptoCurrency', currentCurrency);
    fetchCryptoData();
}

function handleMobileCurrencyChange() {
    currentCurrency = mobileCurrencySelect.value;
    currencySelect.value = currentCurrency;
    localStorage.setItem('cryptoCurrency', currentCurrency);
    fetchCryptoData();
    mobileMenu.classList.remove('active');
}

// ===== Filter Switch =====
function switchFilter(filter) {
    currentFilter = filter;
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    applyFilters();
}

// ===== Refresh =====
function manualRefresh() {
    refreshBtn.classList.add('spinning');
    fetchCryptoData().finally(() => {
        setTimeout(() => refreshBtn.classList.remove('spinning'), 1000);
    });
}

function startAutoRefresh() {
    refreshTimer = setInterval(fetchCryptoData, REFRESH_INTERVAL);
}

function updateLastUpdated() {
    const now = new Date();
    document.getElementById('lastUpdated').textContent = now.toLocaleTimeString();
}

// ===== Theme Toggle =====
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('cryptoTheme', newTheme);
    themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
}

function loadTheme() {
    const savedTheme = localStorage.getItem('cryptoTheme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
}

// ===== Modal Controls =====
function closeModal() {
    cryptoModal.classList.remove('active');
}

// ===== Toast Notification =====
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ===== Utility Functions =====
function formatNumber(num) {
    if (num >= 1) {
        return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 8 });
}

function formatLargeNumber(num) {
    if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toFixed(2);
}

// ===== Cleanup on page unload =====
window.addEventListener('beforeunload', () => {
    if (refreshTimer) clearInterval(refreshTimer);
});

// ===== Demo Data Fallback =====
function loadDemoData() {
    console.log('Loading demo data...');
    allCryptos = [
        {
            id: 'bitcoin',
            symbol: 'btc',
            name: 'Bitcoin',
            image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
            current_price: 43250.50,
            market_cap: 845000000000,
            total_volume: 28500000000,
            high_24h: 44100.00,
            low_24h: 42800.00,
            price_change_percentage_24h: 2.45,
            sparkline_in_7d: { price: generateSparklineData(43250, 0.05) }
        },
        {
            id: 'ethereum',
            symbol: 'eth',
            name: 'Ethereum',
            image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
            current_price: 2280.75,
            market_cap: 274000000000,
            total_volume: 15200000000,
            high_24h: 2320.00,
            low_24h: 2250.00,
            price_change_percentage_24h: 1.85,
            sparkline_in_7d: { price: generateSparklineData(2280, 0.04) }
        },
        {
            id: 'binancecoin',
            symbol: 'bnb',
            name: 'BNB',
            image: 'https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png',
            current_price: 315.20,
            market_cap: 48500000000,
            total_volume: 1850000000,
            high_24h: 320.00,
            low_24h: 310.00,
            price_change_percentage_24h: -0.85,
            sparkline_in_7d: { price: generateSparklineData(315, 0.03) }
        },
        {
            id: 'solana',
            symbol: 'sol',
            name: 'Solana',
            image: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
            current_price: 98.45,
            market_cap: 42000000000,
            total_volume: 2100000000,
            high_24h: 102.00,
            low_24h: 96.50,
            price_change_percentage_24h: 3.25,
            sparkline_in_7d: { price: generateSparklineData(98, 0.06) }
        },
        {
            id: 'ripple',
            symbol: 'xrp',
            name: 'XRP',
            image: 'https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png',
            current_price: 0.52,
            market_cap: 28000000000,
            total_volume: 1200000000,
            high_24h: 0.54,
            low_24h: 0.51,
            price_change_percentage_24h: -1.25,
            sparkline_in_7d: { price: generateSparklineData(0.52, 0.04) }
        },
        {
            id: 'cardano',
            symbol: 'ada',
            name: 'Cardano',
            image: 'https://assets.coingecko.com/coins/images/975/large/cardano.png',
            current_price: 0.48,
            market_cap: 17000000000,
            total_volume: 450000000,
            high_24h: 0.49,
            low_24h: 0.47,
            price_change_percentage_24h: 1.15,
            sparkline_in_7d: { price: generateSparklineData(0.48, 0.03) }
        }
    ];
    
    errorMessage.style.display = 'none';
    loading.style.display = 'none';
    cryptoGrid.style.display = 'grid';
    
    // Set demo global stats
    document.getElementById('totalMarketCap').textContent = '$1.85T';
    document.getElementById('totalVolume').textContent = '$95.2B';
    document.getElementById('btcDominance').textContent = '45.7%';
    
    applyFilters();
    updateLastUpdated();
    showToast('Demo data loaded successfully!');
}

function generateSparklineData(basePrice, volatility) {
    const data = [];
    let price = basePrice;
    for (let i = 0; i < 168; i++) {
        price = price * (1 + (Math.random() - 0.5) * volatility);
        data.push(price);
    }
    return data;
}
