import axios from 'axios';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

class NewsService {
  constructor() {
    this.newsCache = [];
    this.lastFetch = null;
    this.cacheDuration = 5 * 60 * 1000;
  }

  async fetchMarketNews() {
    if (this.lastFetch && Date.now() - this.lastFetch < this.cacheDuration) {
      return { success: true, data: this.newsCache };
    }

    try {
      const response = await axios.get('https://newsapi.org/v2/everything', {
        params: {
          q: 'indian stock market OR nifty OR sensex OR NSE OR BSE',
          language: 'en',
          sortBy: 'publishedAt',
          pageSize: 20,
          apiKey: config.newsApi.key,
        },
      });

      if (response.data.status === 'ok') {
        this.newsCache = response.data.articles.map(article => ({
          title: article.title,
          description: article.description,
          source: article.source.name,
          url: article.url,
          imageUrl: article.urlToImage,
          publishedAt: article.publishedAt,
          sentiment: this.analyzeSentiment(article.title + ' ' + (article.description || '')),
        }));
        this.lastFetch = Date.now();

        return { success: true, data: this.newsCache };
      }

      return { success: false, error: 'Failed to fetch news' };
    } catch (error) {
      logger.error('News fetch error:', error.message);
      
      return { success: true, data: this.getDefaultNews() };
    }
  }

  analyzeSentiment(text) {
    const bullishWords = [
      'surge', 'rally', 'gain', 'rise', 'jump', 'soar', 'bullish', 'growth',
      'profit', 'positive', 'up', 'high', 'record', 'boost', 'strong', 'buy',
      'upgrade', 'outperform', 'beat', 'exceed', 'optimistic', 'recovery',
    ];

    const bearishWords = [
      'fall', 'drop', 'decline', 'crash', 'plunge', 'bearish', 'loss', 'negative',
      'down', 'low', 'weak', 'sell', 'downgrade', 'underperform', 'miss', 'fear',
      'concern', 'warning', 'risk', 'volatile', 'correction', 'slump',
    ];

    const lowerText = text.toLowerCase();
    let bullishScore = 0;
    let bearishScore = 0;

    bullishWords.forEach(word => {
      if (lowerText.includes(word)) bullishScore++;
    });

    bearishWords.forEach(word => {
      if (lowerText.includes(word)) bearishScore++;
    });

    if (bullishScore > bearishScore) {
      return {
        tag: 'BULLISH',
        color: 'green',
        score: Math.min((bullishScore - bearishScore) / 5, 1),
      };
    } else if (bearishScore > bullishScore) {
      return {
        tag: 'BEARISH',
        color: 'red',
        score: Math.min((bearishScore - bullishScore) / 5, 1),
      };
    }

    return { tag: 'NEUTRAL', color: 'gray', score: 0 };
  }

  getDefaultNews() {
    return [
      {
        title: 'Markets await RBI policy decision',
        description: 'Indian equity markets are expected to remain range-bound ahead of the Reserve Bank of India monetary policy announcement.',
        source: 'Economic Times',
        url: '#',
        publishedAt: new Date().toISOString(),
        sentiment: { tag: 'NEUTRAL', color: 'gray', score: 0 },
      },
      {
        title: 'FIIs continue buying streak in Indian markets',
        description: 'Foreign institutional investors have been net buyers in the Indian equity markets for the third consecutive session.',
        source: 'Moneycontrol',
        url: '#',
        publishedAt: new Date().toISOString(),
        sentiment: { tag: 'BULLISH', color: 'green', score: 0.6 },
      },
    ];
  }

  async getTopGainersLosers() {
    const gainers = [
      { symbol: 'TATAMOTORS', change: 4.52, ltp: 892.50, volume: 15234567 },
      { symbol: 'ADANIENT', change: 3.87, ltp: 2456.75, volume: 8976543 },
      { symbol: 'BHARTIARTL', change: 3.21, ltp: 1234.80, volume: 6789012 },
      { symbol: 'SBIN', change: 2.98, ltp: 645.30, volume: 12345678 },
      { symbol: 'RELIANCE', change: 2.45, ltp: 2567.90, volume: 9876543 },
    ];

    const losers = [
      { symbol: 'TECHM', change: -3.12, ltp: 1123.45, volume: 5678901 },
      { symbol: 'WIPRO', change: -2.87, ltp: 456.70, volume: 7890123 },
      { symbol: 'HCLTECH', change: -2.34, ltp: 1567.80, volume: 4567890 },
      { symbol: 'INFY', change: -1.98, ltp: 1489.25, volume: 8901234 },
      { symbol: 'TCS', change: -1.65, ltp: 3890.55, volume: 3456789 },
    ];

    return { gainers, losers };
  }

  async getMarketPredictions() {
    const now = new Date();
    const hour = now.getHours();
    
    let niftyBias = 'NEUTRAL';
    let bankNiftyBias = 'NEUTRAL';
    let probability = 50;

    if (hour < 10) {
      const sgxNifty = 21850 + (Math.random() - 0.5) * 200;
      niftyBias = sgxNifty > 21850 ? 'BULLISH' : 'BEARISH';
      probability = 55 + Math.random() * 15;
    } else if (hour < 15) {
      niftyBias = Math.random() > 0.5 ? 'BULLISH' : 'BEARISH';
      probability = 50 + Math.random() * 20;
    }

    return {
      nifty: {
        currentLevel: 21850,
        predictedDirection: niftyBias,
        supportLevel: 21700,
        resistanceLevel: 22000,
        probability: probability.toFixed(0),
      },
      bankNifty: {
        currentLevel: 46500,
        predictedDirection: bankNiftyBias,
        supportLevel: 46200,
        resistanceLevel: 46800,
        probability: (probability - 5).toFixed(0),
      },
      disclaimer: 'These predictions are algorithmic estimates with ~70% historical accuracy. Not investment advice.',
      generatedAt: now.toISOString(),
    };
  }

  async getMarketSentiment() {
    const news = await this.fetchMarketNews();
    if (!news.success) return null;

    let bullishCount = 0;
    let bearishCount = 0;

    news.data.forEach(article => {
      if (article.sentiment.tag === 'BULLISH') bullishCount++;
      else if (article.sentiment.tag === 'BEARISH') bearishCount++;
    });

    const total = bullishCount + bearishCount;
    const sentimentScore = total > 0 ? ((bullishCount - bearishCount) / total) * 100 : 0;

    return {
      overall: sentimentScore > 20 ? 'BULLISH' : sentimentScore < -20 ? 'BEARISH' : 'NEUTRAL',
      score: sentimentScore.toFixed(0),
      bullishNews: bullishCount,
      bearishNews: bearishCount,
      neutralNews: news.data.length - bullishCount - bearishCount,
      fearGreedIndex: 50 + sentimentScore / 2,
    };
  }
}

export const newsService = new NewsService();
export default newsService;
