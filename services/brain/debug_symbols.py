from data_pipeline.fetcher import get_top_symbols
import logging

logging.basicConfig(level=logging.INFO)

def check_symbols():
    print("--- Checking get_top_symbols ---")
    symbols = get_top_symbols(limit=500)
    print(f"Total symbols returned: {len(symbols)}")
    print(f"First 5: {symbols[:5]}")
    
    if len(symbols) < 500:
        print("❌ PROBLEM: Not getting 500 symbols!")
    else:
        print("✅ Symbol count is correct.")

if __name__ == "__main__":
    check_symbols()
