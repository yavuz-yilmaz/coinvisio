// Deterministic synthetic fixtures for the local portfolio demonstration.
// Never use this data as market data.
export const assets = [
  { symbol: 'BTC', name: 'Bitcoin', price: 68421.76, change: 2.41, volume: '28.4B', color: '#f59e0b' },
  { symbol: 'ETH', name: 'Ethereum', price: 3524.18, change: 1.72, volume: '13.1B', color: '#818cf8' },
  { symbol: 'SOL', name: 'Solana', price: 168.34, change: -0.84, volume: '3.8B', color: '#2dd4bf' },
  { symbol: 'LINK', name: 'Chainlink', price: 17.92, change: 3.16, volume: '480M', color: '#60a5fa' },
  { symbol: 'AVAX', name: 'Avalanche', price: 35.44, change: -1.04, volume: '380M', color: '#fb7185' },
];
export const intervals = { '24h': 24, '7d': 28, '30d': 30 };
export function priceSeries(asset, interval = '7d') {
  const count = intervals[interval] || 28;
  return Array.from({ length: count }, (_, i) => {
    const ratio = i / (count - 1);
    const trend = -0.022 + ratio * 0.026 + Math.sin(i * 1.23) * 0.008 + Math.sin(i * 0.41) * 0.005;
    const last = -0.022 + 0.026 + Math.sin((count - 1) * 1.23) * 0.008 + Math.sin((count - 1) * 0.41) * 0.005;
    const price = Math.round(asset.price * (1 + trend - last) * 100) / 100;
    return { label: interval === '24h' ? `${i}:00` : interval === '7d' ? `Day ${Math.floor(i / 4) + 1} ${(i % 4) * 6}:00` : `Day ${i + 1}`, price };
  });
}
export const activity = [
  { time: '14:42', title: 'Volume anomaly', asset: 'SOL', type: 'Monitor', detail: 'Trading volume exceeded the synthetic baseline.', severity: 'amber' },
  { time: '12:15', title: 'Regime update', asset: 'Market', type: 'Moderate', detail: 'Volatility moved into the middle range.', severity: 'blue' },
  { time: '09:30', title: 'Relative strength', asset: 'ETH', type: 'Observe', detail: 'RSI crossed the demo threshold.', severity: 'green' },
];
