const normalCDF = (x) => {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x) / Math.sqrt(2);

  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

  return 0.5 * (1.0 + sign * y);
};

const normalPDF = (x) => {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
};

export const calculateGreeks = (spotPrice, strikePrice, timeToExpiry, volatility, riskFreeRate, optionType) => {
  if (timeToExpiry <= 0) {
    return {
      delta: optionType === 'CE' ? (spotPrice > strikePrice ? 1 : 0) : (spotPrice < strikePrice ? -1 : 0),
      gamma: 0,
      theta: 0,
      vega: 0,
      rho: 0,
    };
  }

  const S = spotPrice;
  const K = strikePrice;
  const T = timeToExpiry / 365;
  const r = riskFreeRate;
  const sigma = volatility;

  const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
  const d2 = d1 - sigma * Math.sqrt(T);

  let delta, gamma, theta, vega, rho;

  gamma = normalPDF(d1) / (S * sigma * Math.sqrt(T));
  vega = S * normalPDF(d1) * Math.sqrt(T) / 100;

  if (optionType === 'CE') {
    delta = normalCDF(d1);
    theta = (-(S * normalPDF(d1) * sigma) / (2 * Math.sqrt(T)) - r * K * Math.exp(-r * T) * normalCDF(d2)) / 365;
    rho = K * T * Math.exp(-r * T) * normalCDF(d2) / 100;
  } else {
    delta = normalCDF(d1) - 1;
    theta = (-(S * normalPDF(d1) * sigma) / (2 * Math.sqrt(T)) + r * K * Math.exp(-r * T) * normalCDF(-d2)) / 365;
    rho = -K * T * Math.exp(-r * T) * normalCDF(-d2) / 100;
  }

  return {
    delta: parseFloat(delta.toFixed(4)),
    gamma: parseFloat(gamma.toFixed(6)),
    theta: parseFloat(theta.toFixed(2)),
    vega: parseFloat(vega.toFixed(2)),
    rho: parseFloat(rho.toFixed(2)),
  };
};

export const calculateOptionPrice = (spotPrice, strikePrice, timeToExpiry, volatility, riskFreeRate, optionType) => {
  if (timeToExpiry <= 0) {
    if (optionType === 'CE') {
      return Math.max(0, spotPrice - strikePrice);
    } else {
      return Math.max(0, strikePrice - spotPrice);
    }
  }

  const S = spotPrice;
  const K = strikePrice;
  const T = timeToExpiry / 365;
  const r = riskFreeRate;
  const sigma = volatility;

  const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
  const d2 = d1 - sigma * Math.sqrt(T);

  if (optionType === 'CE') {
    return S * normalCDF(d1) - K * Math.exp(-r * T) * normalCDF(d2);
  } else {
    return K * Math.exp(-r * T) * normalCDF(-d2) - S * normalCDF(-d1);
  }
};

export const calculateImpliedVolatility = (optionPrice, spotPrice, strikePrice, timeToExpiry, riskFreeRate, optionType) => {
  let sigma = 0.3;
  const tolerance = 0.0001;
  const maxIterations = 100;

  for (let i = 0; i < maxIterations; i++) {
    const price = calculateOptionPrice(spotPrice, strikePrice, timeToExpiry, sigma, riskFreeRate, optionType);
    const vega = calculateGreeks(spotPrice, strikePrice, timeToExpiry, sigma, riskFreeRate, optionType).vega * 100;

    if (Math.abs(vega) < 0.0001) break;

    const diff = optionPrice - price;
    if (Math.abs(diff) < tolerance) break;

    sigma = sigma + diff / vega;
    if (sigma <= 0) sigma = 0.01;
  }

  return parseFloat(sigma.toFixed(4));
};

export default { calculateGreeks, calculateOptionPrice, calculateImpliedVolatility };
