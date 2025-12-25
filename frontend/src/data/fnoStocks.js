// NSE F&O Stocks List (All stocks with derivatives)
export const fnoStocks = [
  // Index
  { symbol: 'NIFTY', name: 'Nifty 50', type: 'INDEX', lotSize: 25 },
  { symbol: 'BANKNIFTY', name: 'Bank Nifty', type: 'INDEX', lotSize: 15 },
  { symbol: 'FINNIFTY', name: 'Fin Nifty', type: 'INDEX', lotSize: 25 },
  { symbol: 'MIDCPNIFTY', name: 'Midcap Nifty', type: 'INDEX', lotSize: 50 },
  
  // Banking & Finance
  { symbol: 'HDFCBANK', name: 'HDFC Bank', type: 'STOCK', lotSize: 550 },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', type: 'STOCK', lotSize: 700 },
  { symbol: 'SBIN', name: 'State Bank of India', type: 'STOCK', lotSize: 750 },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', type: 'STOCK', lotSize: 400 },
  { symbol: 'AXISBANK', name: 'Axis Bank', type: 'STOCK', lotSize: 625 },
  { symbol: 'INDUSINDBK', name: 'IndusInd Bank', type: 'STOCK', lotSize: 400 },
  { symbol: 'BANDHANBNK', name: 'Bandhan Bank', type: 'STOCK', lotSize: 2500 },
  { symbol: 'FEDERALBNK', name: 'Federal Bank', type: 'STOCK', lotSize: 5000 },
  { symbol: 'IDFCFIRSTB', name: 'IDFC First Bank', type: 'STOCK', lotSize: 7500 },
  { symbol: 'PNB', name: 'Punjab National Bank', type: 'STOCK', lotSize: 8000 },
  { symbol: 'BANKBARODA', name: 'Bank of Baroda', type: 'STOCK', lotSize: 2925 },
  { symbol: 'AUBANK', name: 'AU Small Finance Bank', type: 'STOCK', lotSize: 1000 },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance', type: 'STOCK', lotSize: 125 },
  { symbol: 'BAJAJFINSV', name: 'Bajaj Finserv', type: 'STOCK', lotSize: 500 },
  { symbol: 'CHOLAFIN', name: 'Cholamandalam Inv', type: 'STOCK', lotSize: 625 },
  { symbol: 'MUTHOOTFIN', name: 'Muthoot Finance', type: 'STOCK', lotSize: 375 },
  { symbol: 'MANAPPURAM', name: 'Manappuram Finance', type: 'STOCK', lotSize: 4000 },
  { symbol: 'SBILIFE', name: 'SBI Life Insurance', type: 'STOCK', lotSize: 375 },
  { symbol: 'HDFCLIFE', name: 'HDFC Life Insurance', type: 'STOCK', lotSize: 1100 },
  { symbol: 'ICICIPRULI', name: 'ICICI Prudential Life', type: 'STOCK', lotSize: 1500 },
  { symbol: 'ICICIGI', name: 'ICICI Lombard', type: 'STOCK', lotSize: 500 },
  { symbol: 'SBICARD', name: 'SBI Cards', type: 'STOCK', lotSize: 800 },
  
  // IT & Tech
  { symbol: 'TCS', name: 'Tata Consultancy', type: 'STOCK', lotSize: 175 },
  { symbol: 'INFY', name: 'Infosys', type: 'STOCK', lotSize: 400 },
  { symbol: 'WIPRO', name: 'Wipro', type: 'STOCK', lotSize: 1500 },
  { symbol: 'HCLTECH', name: 'HCL Technologies', type: 'STOCK', lotSize: 350 },
  { symbol: 'TECHM', name: 'Tech Mahindra', type: 'STOCK', lotSize: 600 },
  { symbol: 'LTIM', name: 'LTIMindtree', type: 'STOCK', lotSize: 150 },
  { symbol: 'COFORGE', name: 'Coforge', type: 'STOCK', lotSize: 75 },
  { symbol: 'MPHASIS', name: 'Mphasis', type: 'STOCK', lotSize: 275 },
  { symbol: 'PERSISTENT', name: 'Persistent Systems', type: 'STOCK', lotSize: 150 },
  
  // Oil & Gas
  { symbol: 'RELIANCE', name: 'Reliance Industries', type: 'STOCK', lotSize: 250 },
  { symbol: 'ONGC', name: 'ONGC', type: 'STOCK', lotSize: 1925 },
  { symbol: 'IOC', name: 'Indian Oil Corp', type: 'STOCK', lotSize: 4875 },
  { symbol: 'BPCL', name: 'Bharat Petroleum', type: 'STOCK', lotSize: 1800 },
  { symbol: 'HINDPETRO', name: 'Hindustan Petroleum', type: 'STOCK', lotSize: 1350 },
  { symbol: 'GAIL', name: 'GAIL India', type: 'STOCK', lotSize: 4575 },
  { symbol: 'PETRONET', name: 'Petronet LNG', type: 'STOCK', lotSize: 3000 },
  { symbol: 'OIL', name: 'Oil India', type: 'STOCK', lotSize: 1350 },
  
  // Auto
  { symbol: 'TATAMOTORS', name: 'Tata Motors', type: 'STOCK', lotSize: 550 },
  { symbol: 'MARUTI', name: 'Maruti Suzuki', type: 'STOCK', lotSize: 50 },
  { symbol: 'M&M', name: 'Mahindra & Mahindra', type: 'STOCK', lotSize: 350 },
  { symbol: 'BAJAJ-AUTO', name: 'Bajaj Auto', type: 'STOCK', lotSize: 125 },
  { symbol: 'HEROMOTOCO', name: 'Hero MotoCorp', type: 'STOCK', lotSize: 150 },
  { symbol: 'EICHERMOT', name: 'Eicher Motors', type: 'STOCK', lotSize: 175 },
  { symbol: 'ASHOKLEY', name: 'Ashok Leyland', type: 'STOCK', lotSize: 3800 },
  { symbol: 'TVSMOTOR', name: 'TVS Motor', type: 'STOCK', lotSize: 350 },
  { symbol: 'BALKRISIND', name: 'Balkrishna Ind', type: 'STOCK', lotSize: 200 },
  { symbol: 'MRF', name: 'MRF Ltd', type: 'STOCK', lotSize: 5 },
  { symbol: 'APOLLOTYRE', name: 'Apollo Tyres', type: 'STOCK', lotSize: 1750 },
  { symbol: 'MOTHERSON', name: 'Motherson Sumi', type: 'STOCK', lotSize: 6000 },
  { symbol: 'BOSCHLTD', name: 'Bosch Ltd', type: 'STOCK', lotSize: 25 },
  { symbol: 'EXIDEIND', name: 'Exide Industries', type: 'STOCK', lotSize: 1800 },
  
  // Pharma & Healthcare
  { symbol: 'SUNPHARMA', name: 'Sun Pharma', type: 'STOCK', lotSize: 350 },
  { symbol: 'DRREDDY', name: 'Dr Reddys Labs', type: 'STOCK', lotSize: 125 },
  { symbol: 'CIPLA', name: 'Cipla', type: 'STOCK', lotSize: 650 },
  { symbol: 'DIVISLAB', name: 'Divis Laboratories', type: 'STOCK', lotSize: 150 },
  { symbol: 'AUROPHARMA', name: 'Aurobindo Pharma', type: 'STOCK', lotSize: 500 },
  { symbol: 'LUPIN', name: 'Lupin', type: 'STOCK', lotSize: 425 },
  { symbol: 'BIOCON', name: 'Biocon', type: 'STOCK', lotSize: 2300 },
  { symbol: 'TORNTPHARM', name: 'Torrent Pharma', type: 'STOCK', lotSize: 250 },
  { symbol: 'ALKEM', name: 'Alkem Laboratories', type: 'STOCK', lotSize: 150 },
  { symbol: 'APOLLOHOSP', name: 'Apollo Hospitals', type: 'STOCK', lotSize: 125 },
  { symbol: 'MAXHEALTH', name: 'Max Healthcare', type: 'STOCK', lotSize: 1050 },
  { symbol: 'FORTIS', name: 'Fortis Healthcare', type: 'STOCK', lotSize: 1400 },
  
  // Metals & Mining
  { symbol: 'TATASTEEL', name: 'Tata Steel', type: 'STOCK', lotSize: 4061 },
  { symbol: 'JSWSTEEL', name: 'JSW Steel', type: 'STOCK', lotSize: 675 },
  { symbol: 'HINDALCO', name: 'Hindalco', type: 'STOCK', lotSize: 1075 },
  { symbol: 'VEDL', name: 'Vedanta Ltd', type: 'STOCK', lotSize: 1650 },
  { symbol: 'COALINDIA', name: 'Coal India', type: 'STOCK', lotSize: 2400 },
  { symbol: 'NMDC', name: 'NMDC', type: 'STOCK', lotSize: 4500 },
  { symbol: 'SAIL', name: 'Steel Authority', type: 'STOCK', lotSize: 5700 },
  { symbol: 'JINDALSTEL', name: 'Jindal Steel', type: 'STOCK', lotSize: 750 },
  { symbol: 'NATIONALUM', name: 'National Aluminium', type: 'STOCK', lotSize: 4125 },
  { symbol: 'HINDZINC', name: 'Hindustan Zinc', type: 'STOCK', lotSize: 2100 },
  
  // FMCG
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', type: 'STOCK', lotSize: 300 },
  { symbol: 'ITC', name: 'ITC Ltd', type: 'STOCK', lotSize: 1600 },
  { symbol: 'NESTLEIND', name: 'Nestle India', type: 'STOCK', lotSize: 25 },
  { symbol: 'BRITANNIA', name: 'Britannia Industries', type: 'STOCK', lotSize: 100 },
  { symbol: 'DABUR', name: 'Dabur India', type: 'STOCK', lotSize: 1250 },
  { symbol: 'MARICO', name: 'Marico', type: 'STOCK', lotSize: 1200 },
  { symbol: 'GODREJCP', name: 'Godrej Consumer', type: 'STOCK', lotSize: 500 },
  { symbol: 'COLPAL', name: 'Colgate Palmolive', type: 'STOCK', lotSize: 350 },
  { symbol: 'TATACONSUM', name: 'Tata Consumer', type: 'STOCK', lotSize: 600 },
  { symbol: 'VBL', name: 'Varun Beverages', type: 'STOCK', lotSize: 400 },
  { symbol: 'UBL', name: 'United Breweries', type: 'STOCK', lotSize: 350 },
  { symbol: 'MCDOWELL-N', name: 'United Spirits', type: 'STOCK', lotSize: 625 },
  
  // Infrastructure & Construction
  { symbol: 'LT', name: 'Larsen & Toubro', type: 'STOCK', lotSize: 150 },
  { symbol: 'ADANIENT', name: 'Adani Enterprises', type: 'STOCK', lotSize: 250 },
  { symbol: 'ADANIPORTS', name: 'Adani Ports', type: 'STOCK', lotSize: 625 },
  { symbol: 'ADANIGREEN', name: 'Adani Green Energy', type: 'STOCK', lotSize: 325 },
  { symbol: 'ULTRACEMCO', name: 'UltraTech Cement', type: 'STOCK', lotSize: 50 },
  { symbol: 'SHREECEM', name: 'Shree Cement', type: 'STOCK', lotSize: 25 },
  { symbol: 'AMBUJACEM', name: 'Ambuja Cements', type: 'STOCK', lotSize: 1200 },
  { symbol: 'ACC', name: 'ACC Ltd', type: 'STOCK', lotSize: 250 },
  { symbol: 'GRASIM', name: 'Grasim Industries', type: 'STOCK', lotSize: 350 },
  { symbol: 'DLF', name: 'DLF Ltd', type: 'STOCK', lotSize: 825 },
  { symbol: 'GODREJPROP', name: 'Godrej Properties', type: 'STOCK', lotSize: 325 },
  { symbol: 'OBEROIRLTY', name: 'Oberoi Realty', type: 'STOCK', lotSize: 400 },
  { symbol: 'PRESTIGE', name: 'Prestige Estates', type: 'STOCK', lotSize: 625 },
  { symbol: 'LODHA', name: 'Macrotech Developers', type: 'STOCK', lotSize: 525 },
  
  // Power & Utilities
  { symbol: 'POWERGRID', name: 'Power Grid Corp', type: 'STOCK', lotSize: 2700 },
  { symbol: 'NTPC', name: 'NTPC Ltd', type: 'STOCK', lotSize: 1800 },
  { symbol: 'TATAPOWER', name: 'Tata Power', type: 'STOCK', lotSize: 1350 },
  { symbol: 'ADANIPOWER', name: 'Adani Power', type: 'STOCK', lotSize: 1250 },
  { symbol: 'NHPC', name: 'NHPC Ltd', type: 'STOCK', lotSize: 8000 },
  { symbol: 'SJVN', name: 'SJVN Ltd', type: 'STOCK', lotSize: 5000 },
  { symbol: 'TORNTPOWER', name: 'Torrent Power', type: 'STOCK', lotSize: 500 },
  { symbol: 'CESC', name: 'CESC Ltd', type: 'STOCK', lotSize: 550 },
  { symbol: 'IEX', name: 'Indian Energy Exchange', type: 'STOCK', lotSize: 3750 },
  
  // Telecom
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', type: 'STOCK', lotSize: 475 },
  { symbol: 'IDEA', name: 'Vodafone Idea', type: 'STOCK', lotSize: 50000 },
  { symbol: 'INDUSTOWER', name: 'Indus Towers', type: 'STOCK', lotSize: 2100 },
  
  // Consumer Durables & Retail
  { symbol: 'TITAN', name: 'Titan Company', type: 'STOCK', lotSize: 175 },
  { symbol: 'HAVELLS', name: 'Havells India', type: 'STOCK', lotSize: 550 },
  { symbol: 'VOLTAS', name: 'Voltas', type: 'STOCK', lotSize: 400 },
  { symbol: 'CROMPTON', name: 'Crompton Greaves', type: 'STOCK', lotSize: 1500 },
  { symbol: 'BLUESTARCO', name: 'Blue Star Ltd', type: 'STOCK', lotSize: 350 },
  { symbol: 'WHIRLPOOL', name: 'Whirlpool India', type: 'STOCK', lotSize: 400 },
  { symbol: 'PAGEIND', name: 'Page Industries', type: 'STOCK', lotSize: 15 },
  { symbol: 'TRENT', name: 'Trent Ltd', type: 'STOCK', lotSize: 100 },
  { symbol: 'DMART', name: 'Avenue Supermarts', type: 'STOCK', lotSize: 125 },
  { symbol: 'ZOMATO', name: 'Zomato', type: 'STOCK', lotSize: 2900 },
  { symbol: 'NYKAA', name: 'FSN E-Commerce', type: 'STOCK', lotSize: 3500 },
  { symbol: 'POLICYBZR', name: 'PB Fintech', type: 'STOCK', lotSize: 750 },
  { symbol: 'PAYTM', name: 'One97 Communications', type: 'STOCK', lotSize: 800 },
  
  // Chemicals
  { symbol: 'PIDILITIND', name: 'Pidilite Industries', type: 'STOCK', lotSize: 250 },
  { symbol: 'ASIANPAINT', name: 'Asian Paints', type: 'STOCK', lotSize: 200 },
  { symbol: 'BERGEPAINT', name: 'Berger Paints', type: 'STOCK', lotSize: 1100 },
  { symbol: 'SRF', name: 'SRF Ltd', type: 'STOCK', lotSize: 250 },
  { symbol: 'PIIND', name: 'PI Industries', type: 'STOCK', lotSize: 175 },
  { symbol: 'DEEPAKNTR', name: 'Deepak Nitrite', type: 'STOCK', lotSize: 250 },
  { symbol: 'ATUL', name: 'Atul Ltd', type: 'STOCK', lotSize: 75 },
  { symbol: 'NAVINFLUOR', name: 'Navin Fluorine', type: 'STOCK', lotSize: 175 },
  { symbol: 'UPL', name: 'UPL Ltd', type: 'STOCK', lotSize: 1300 },
  { symbol: 'COROMANDEL', name: 'Coromandel International', type: 'STOCK', lotSize: 425 },
  
  // Others
  { symbol: 'LTTS', name: 'L&T Technology', type: 'STOCK', lotSize: 150 },
  { symbol: 'HAL', name: 'Hindustan Aeronautics', type: 'STOCK', lotSize: 150 },
  { symbol: 'BEL', name: 'Bharat Electronics', type: 'STOCK', lotSize: 2750 },
  { symbol: 'BHEL', name: 'Bharat Heavy Electricals', type: 'STOCK', lotSize: 3150 },
  { symbol: 'SIEMENS', name: 'Siemens Ltd', type: 'STOCK', lotSize: 75 },
  { symbol: 'ABB', name: 'ABB India', type: 'STOCK', lotSize: 125 },
  { symbol: 'CUMMINSIND', name: 'Cummins India', type: 'STOCK', lotSize: 300 },
  { symbol: 'IRCTC', name: 'IRCTC', type: 'STOCK', lotSize: 625 },
  { symbol: 'INDIGO', name: 'InterGlobe Aviation', type: 'STOCK', lotSize: 175 },
  { symbol: 'CONCOR', name: 'Container Corp', type: 'STOCK', lotSize: 800 },
  { symbol: 'RECLTD', name: 'REC Ltd', type: 'STOCK', lotSize: 1500 },
  { symbol: 'PFC', name: 'Power Finance Corp', type: 'STOCK', lotSize: 1650 },
  { symbol: 'CANFINHOME', name: 'Can Fin Homes', type: 'STOCK', lotSize: 975 },
  { symbol: 'LICHSGFIN', name: 'LIC Housing Finance', type: 'STOCK', lotSize: 1000 },
  { symbol: 'LICI', name: 'Life Insurance Corp', type: 'STOCK', lotSize: 700 },
  { symbol: 'GICRE', name: 'GIC Re', type: 'STOCK', lotSize: 2000 },
  { symbol: 'NIACL', name: 'New India Assurance', type: 'STOCK', lotSize: 2700 },
  { symbol: 'HDFCAMC', name: 'HDFC AMC', type: 'STOCK', lotSize: 150 },
  { symbol: 'MFSL', name: 'Max Financial Services', type: 'STOCK', lotSize: 550 },
  { symbol: 'INDHOTEL', name: 'Indian Hotels', type: 'STOCK', lotSize: 1125 },
  { symbol: 'DIXON', name: 'Dixon Technologies', type: 'STOCK', lotSize: 50 },
  { symbol: 'POLYCAB', name: 'Polycab India', type: 'STOCK', lotSize: 125 },
  { symbol: 'ASTRAL', name: 'Astral Ltd', type: 'STOCK', lotSize: 275 },
  { symbol: 'SUPREMEIND', name: 'Supreme Industries', type: 'STOCK', lotSize: 100 },
  { symbol: 'AARTIIND', name: 'Aarti Industries', type: 'STOCK', lotSize: 850 },
  { symbol: 'METROPOLIS', name: 'Metropolis Healthcare', type: 'STOCK', lotSize: 350 },
  { symbol: 'DELHIVERY', name: 'Delhivery', type: 'STOCK', lotSize: 1625 },
];

// Get indices only
export const indices = fnoStocks.filter(s => s.type === 'INDEX');

// Get stocks only
export const stocks = fnoStocks.filter(s => s.type === 'STOCK');

// Search function
export const searchFnoStocks = (query) => {
  if (!query) return fnoStocks.slice(0, 10);
  const lowerQuery = query.toLowerCase();
  return fnoStocks.filter(
    s => s.symbol.toLowerCase().includes(lowerQuery) || 
         s.name.toLowerCase().includes(lowerQuery)
  ).slice(0, 15);
};

// Get stock by symbol
export const getStockBySymbol = (symbol) => {
  return fnoStocks.find(s => s.symbol === symbol);
};
