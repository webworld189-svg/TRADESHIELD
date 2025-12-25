import { supabaseAdmin } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

class OIAnalysisService {
  constructor() {
    this.oiHistory = new Map();
  }

  analyzeOIData(optionChain) {
    const chain = optionChain.chain;
    const spotPrice = optionChain.spotPrice;
    const atmStrike = optionChain.atmStrike;

    let totalCallOI = 0;
    let totalPutOI = 0;
    let totalCallOIChange = 0;
    let totalPutOIChange = 0;

    const oiByStrike = chain.map(row => {
      totalCallOI += row.call.oi;
      totalPutOI += row.put.oi;
      totalCallOIChange += row.call.oiChange || 0;
      totalPutOIChange += row.put.oiChange || 0;

      return {
        strike: row.strike,
        callOI: row.call.oi,
        putOI: row.put.oi,
        callOIChange: row.call.oiChange || 0,
        putOIChange: row.put.oiChange || 0,
        netOI: row.put.oi - row.call.oi,
        isATM: row.isATM,
      };
    });

    const maxCallOI = Math.max(...chain.map(r => r.call.oi));
    const maxPutOI = Math.max(...chain.map(r => r.put.oi));
    const maxCallOIStrike = chain.find(r => r.call.oi === maxCallOI)?.strike;
    const maxPutOIStrike = chain.find(r => r.put.oi === maxPutOI)?.strike;

    const pcr = totalPutOI / totalCallOI;
    const pcrChange = totalPutOIChange / (totalCallOIChange || 1);

    const support = this.findSupportResistance(chain, 'support', spotPrice);
    const resistance = this.findSupportResistance(chain, 'resistance', spotPrice);

    const unwinding = this.detectUnwinding(chain);
    const freshBuildup = this.detectFreshBuildup(chain);

    return {
      summary: {
        totalCallOI,
        totalPutOI,
        pcr: parseFloat(pcr.toFixed(2)),
        pcrInterpretation: this.interpretPCR(pcr),
        totalCallOIChange,
        totalPutOIChange,
        pcrChange: parseFloat(pcrChange.toFixed(2)),
      },
      keyLevels: {
        maxCallOIStrike,
        maxPutOIStrike,
        immediateSupport: support[0],
        immediateResistance: resistance[0],
        strongSupport: support[1],
        strongResistance: resistance[1],
      },
      oiByStrike,
      signals: {
        unwinding,
        freshBuildup,
        sentiment: this.determineSentiment(pcr, pcrChange, totalCallOIChange, totalPutOIChange),
      },
      interpretation: this.generateInterpretation(pcr, maxCallOIStrike, maxPutOIStrike, spotPrice),
    };
  }

  findSupportResistance(chain, type, spotPrice) {
    const levels = [];
    
    if (type === 'support') {
      const belowSpot = chain
        .filter(r => r.strike < spotPrice)
        .sort((a, b) => b.put.oi - a.put.oi);
      
      levels.push(belowSpot[0]?.strike);
      levels.push(belowSpot[1]?.strike);
    } else {
      const aboveSpot = chain
        .filter(r => r.strike > spotPrice)
        .sort((a, b) => b.call.oi - a.call.oi);
      
      levels.push(aboveSpot[0]?.strike);
      levels.push(aboveSpot[1]?.strike);
    }

    return levels.filter(Boolean);
  }

  detectUnwinding(chain) {
    const unwinding = [];
    
    chain.forEach(row => {
      if (row.call.oiChange < -10000 && row.call.oi > 50000) {
        unwinding.push({
          strike: row.strike,
          type: 'CALL',
          oiChange: row.call.oiChange,
          signal: 'Call writers exiting - Bullish',
        });
      }
      if (row.put.oiChange < -10000 && row.put.oi > 50000) {
        unwinding.push({
          strike: row.strike,
          type: 'PUT',
          oiChange: row.put.oiChange,
          signal: 'Put writers exiting - Bearish',
        });
      }
    });

    return unwinding;
  }

  detectFreshBuildup(chain) {
    const buildup = [];
    
    chain.forEach(row => {
      if (row.call.oiChange > 20000) {
        buildup.push({
          strike: row.strike,
          type: 'CALL',
          oiChange: row.call.oiChange,
          signal: 'Fresh Call writing - Resistance building',
        });
      }
      if (row.put.oiChange > 20000) {
        buildup.push({
          strike: row.strike,
          type: 'PUT',
          oiChange: row.put.oiChange,
          signal: 'Fresh Put writing - Support building',
        });
      }
    });

    return buildup;
  }

  interpretPCR(pcr) {
    if (pcr > 1.5) return 'Extremely Bullish (High Put writing)';
    if (pcr > 1.2) return 'Bullish';
    if (pcr > 0.8) return 'Neutral';
    if (pcr > 0.5) return 'Bearish';
    return 'Extremely Bearish (High Call writing)';
  }

  determineSentiment(pcr, pcrChange, callOIChange, putOIChange) {
    let score = 0;
    
    if (pcr > 1.2) score += 2;
    else if (pcr > 1) score += 1;
    else if (pcr < 0.8) score -= 2;
    else if (pcr < 1) score -= 1;

    if (pcrChange > 1.1) score += 1;
    else if (pcrChange < 0.9) score -= 1;

    if (putOIChange > callOIChange * 1.5) score += 1;
    else if (callOIChange > putOIChange * 1.5) score -= 1;

    if (score >= 3) return { label: 'STRONGLY_BULLISH', score };
    if (score >= 1) return { label: 'BULLISH', score };
    if (score <= -3) return { label: 'STRONGLY_BEARISH', score };
    if (score <= -1) return { label: 'BEARISH', score };
    return { label: 'NEUTRAL', score };
  }

  generateInterpretation(pcr, maxCallOIStrike, maxPutOIStrike, spotPrice) {
    const interpretations = [];

    interpretations.push(`PCR at ${pcr.toFixed(2)} indicates ${this.interpretPCR(pcr)}`);
    
    if (maxCallOIStrike) {
      const distanceToResistance = ((maxCallOIStrike - spotPrice) / spotPrice * 100).toFixed(2);
      interpretations.push(`Max Call OI at ${maxCallOIStrike} (${distanceToResistance}% away) - Strong Resistance`);
    }
    
    if (maxPutOIStrike) {
      const distanceToSupport = ((spotPrice - maxPutOIStrike) / spotPrice * 100).toFixed(2);
      interpretations.push(`Max Put OI at ${maxPutOIStrike} (${distanceToSupport}% away) - Strong Support`);
    }

    if (maxCallOIStrike && maxPutOIStrike) {
      const range = maxCallOIStrike - maxPutOIStrike;
      interpretations.push(`Expected range: ${maxPutOIStrike} - ${maxCallOIStrike} (${range} points)`);
    }

    return interpretations;
  }

  getOIChart(optionChain) {
    return optionChain.chain.map(row => ({
      strike: row.strike,
      callOI: row.call.oi,
      putOI: row.put.oi,
      callOIChange: row.call.oiChange || 0,
      putOIChange: row.put.oiChange || 0,
    }));
  }

  getOIChangeChart(optionChain) {
    return optionChain.chain
      .filter(row => Math.abs(row.call.oiChange || 0) > 1000 || Math.abs(row.put.oiChange || 0) > 1000)
      .map(row => ({
        strike: row.strike,
        callOIChange: row.call.oiChange || 0,
        putOIChange: row.put.oiChange || 0,
      }));
  }
}

export const oiAnalysis = new OIAnalysisService();
export default oiAnalysis;
