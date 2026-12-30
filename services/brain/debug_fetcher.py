from data_pipeline.fetcher import sync_daily_data
import yfinance as yf
import pandas as pd
import logging

# Configure logging to print to console
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def test_single_coin_logic():
    symbol = "BTC-USD"
    print(f"--- Debugging logic for {symbol} ---")
    
    # 1. Fetch
    print("1. Fetching 1h data (2y)...")
    ticker = yf.Ticker(symbol)
    df = ticker.history(period="2y", interval="1h")
    print(f"   Raw 1h Rows: {len(df)}")
    if not df.empty:
        print(f"   Sample indices: {df.index[0]} to {df.index[-1]}")
        
    # 2. Resample
    print("\n2. Resampling to 6h...")
    agg_dict = {
        "Open": "first",
        "High": "max",
        "Low": "min",
        "Close": "last",
        "Volume": "sum"
    }
    if not isinstance(df.index, pd.DatetimeIndex):
            df.index = pd.to_datetime(df.index)
            
    df_6h = df.resample("6h").agg(agg_dict)
    print(f"   Resampled 6h Rows (Pre-filter): {len(df_6h)}")
    
    # 3. Filter
    print("\n3. Filtering Volume > 0...")
    valid_rows = 0
    for date, row in df_6h.iterrows():
        if pd.isna(row["Volume"]) or float(row["Volume"]) <= 0:
            continue
        valid_rows += 1
        
    print(f"   Final Valid Rows to Upsert: {valid_rows}")
    
    # Expected: ~2920 (365*2*4)
    if valid_rows < 1000:
        print("\n⚠️ WARNING: Row count is suspiciously low!")
    else:
        print("\n✅ Logic looks consistent for one coin.")

if __name__ == "__main__":
    test_single_coin_logic()
