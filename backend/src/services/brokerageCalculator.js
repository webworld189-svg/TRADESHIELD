class BrokerageCalculator {
  constructor() {
    this.charges = {
      angelOne: {
        name: 'Angel One',
        brokerage: { equity: 20, fno: 20, type: 'flat' },
        stt: { buy: 0, sell: 0.0125, fno: 0.0125 },
        transactionCharge: { nse: 0.00345, bse: 0.00345, fno: 0.05 },
        gst: 18,
        sebiCharges: 0.0001,
        stampDuty: { buy: 0.003, sell: 0 },
      },
      zerodha: {
        name: 'Zerodha',
        brokerage: { equity: 20, fno: 20, type: 'flat' },
        stt: { buy: 0, sell: 0.0125, fno: 0.0125 },
        transactionCharge: { nse: 0.00345, bse: 0.00345, fno: 0.05 },
        gst: 18,
        sebiCharges: 0.0001,
        stampDuty: { buy: 0.003, sell: 0 },
      },
    };
  }

  calculateCharges(params) {
    const {
      broker = 'angelOne',
      segment = 'fno',
      buyPrice,
      sellPrice,
      quantity,
      isIntraday = true,
    } = params;

    const brokerConfig = this.charges[broker] || this.charges.angelOne;
    const turnover = (buyPrice + sellPrice) * quantity;
    const buyTurnover = buyPrice * quantity;
    const sellTurnover = sellPrice * quantity;

    const brokerage = Math.min(brokerConfig.brokerage.fno * 2, turnover * 0.0025);

    let stt = 0;
    if (segment === 'fno') {
      stt = sellTurnover * (brokerConfig.stt.fno / 100);
    } else {
      if (isIntraday) {
        stt = sellTurnover * (brokerConfig.stt.sell / 100);
      } else {
        stt = buyTurnover * (brokerConfig.stt.buy / 100) + sellTurnover * (brokerConfig.stt.sell / 100);
      }
    }

    const exchangeRate = segment === 'fno' 
      ? brokerConfig.transactionCharge.fno 
      : brokerConfig.transactionCharge.nse;
    const transactionCharges = turnover * (exchangeRate / 100);

    const sebiCharges = turnover * (brokerConfig.sebiCharges / 100);

    const stampDuty = buyTurnover * (brokerConfig.stampDuty.buy / 100);

    const gstableAmount = brokerage + transactionCharges + sebiCharges;
    const gst = gstableAmount * (brokerConfig.gst / 100);

    const totalCharges = brokerage + stt + transactionCharges + gst + sebiCharges + stampDuty;

    const grossPnL = (sellPrice - buyPrice) * quantity;
    const netPnL = grossPnL - totalCharges;

    const breakeven = buyPrice + (totalCharges / quantity);

    return {
      success: true,
      data: {
        broker: brokerConfig.name,
        segment,
        turnover: parseFloat(turnover.toFixed(2)),
        breakdown: {
          brokerage: parseFloat(brokerage.toFixed(2)),
          stt: parseFloat(stt.toFixed(2)),
          transactionCharges: parseFloat(transactionCharges.toFixed(2)),
          gst: parseFloat(gst.toFixed(2)),
          sebiCharges: parseFloat(sebiCharges.toFixed(2)),
          stampDuty: parseFloat(stampDuty.toFixed(2)),
        },
        totalCharges: parseFloat(totalCharges.toFixed(2)),
        chargesPercent: parseFloat((totalCharges / turnover * 100).toFixed(4)),
        grossPnL: parseFloat(grossPnL.toFixed(2)),
        netPnL: parseFloat(netPnL.toFixed(2)),
        breakeven: parseFloat(breakeven.toFixed(2)),
        pointsToBreakeven: parseFloat((breakeven - buyPrice).toFixed(2)),
      },
    };
  }

  calculateOptionsCharges(params) {
    const {
      broker = 'angelOne',
      premium,
      strikePrice,
      quantity,
      lotSize,
      action = 'BUY',
    } = params;

    const totalQuantity = quantity * lotSize;
    const premiumValue = premium * totalQuantity;
    const notionalValue = strikePrice * totalQuantity;

    const brokerage = action === 'BUY' ? 20 : 20;

    const stt = action === 'SELL' ? premiumValue * 0.0005 : 0;

    const transactionCharges = premiumValue * 0.00053;

    const sebiCharges = premiumValue * 0.000001;

    const stampDuty = action === 'BUY' ? premiumValue * 0.00003 : 0;

    const gstableAmount = brokerage + transactionCharges + sebiCharges;
    const gst = gstableAmount * 0.18;

    const totalCharges = brokerage + stt + transactionCharges + gst + sebiCharges + stampDuty;

    return {
      success: true,
      data: {
        action,
        premium,
        quantity: totalQuantity,
        premiumValue: parseFloat(premiumValue.toFixed(2)),
        breakdown: {
          brokerage: parseFloat(brokerage.toFixed(2)),
          stt: parseFloat(stt.toFixed(2)),
          transactionCharges: parseFloat(transactionCharges.toFixed(2)),
          gst: parseFloat(gst.toFixed(2)),
          sebiCharges: parseFloat(sebiCharges.toFixed(2)),
          stampDuty: parseFloat(stampDuty.toFixed(2)),
        },
        totalCharges: parseFloat(totalCharges.toFixed(2)),
        netCost: parseFloat((premiumValue + (action === 'BUY' ? totalCharges : -totalCharges)).toFixed(2)),
      },
    };
  }

  comparebrokers(tradeParams) {
    const results = {};
    
    for (const broker of Object.keys(this.charges)) {
      results[broker] = this.calculateCharges({ ...tradeParams, broker });
    }

    const cheapest = Object.entries(results)
      .sort((a, b) => a[1].data.totalCharges - b[1].data.totalCharges)[0];

    return {
      comparison: results,
      recommendation: {
        broker: cheapest[0],
        savings: Object.values(results)
          .reduce((max, r) => Math.max(max, r.data.totalCharges), 0) - cheapest[1].data.totalCharges,
      },
    };
  }
}

export const brokerageCalculator = new BrokerageCalculator();
export default brokerageCalculator;
