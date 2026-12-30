from database.db_client import get_supabase_client
from data_pipeline.fetcher import sync_coin_metadata, STABLECOINS
import logging

# Enable detailed logging
logging.basicConfig(level=logging.INFO)

def debug_sync():
    supabase = get_supabase_client()
    print("--- Debugging Metadata Sync ---")
    
    # 1. Check current count
    try:
        res = supabase.table("coins").select("symbol", count="exact").execute()
        count_before = res.count
        print(f"Current 'coins' count: {count_before}")
    except Exception as e:
        print(f"Error checking count: {e}")

    # 2. Run sync
    print("\n--- Running Sync ---")
    sync_coin_metadata(supabase)
    
    # 3. Check count after
    try:
        res = supabase.table("coins").select("symbol", count="exact").execute()
        count_after = res.count
        print(f"New 'coins' count: {count_after}")
        
        # Check missed
        print(f"Stablecoins filtered: {STABLECOINS}")
    except Exception as e:
        print(f"Error checking count: {e}")

if __name__ == "__main__":
    debug_sync()
