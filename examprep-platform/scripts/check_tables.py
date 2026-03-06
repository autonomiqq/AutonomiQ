import os
from supabase import create_client, Client

url: str = "https://rsuclwmkkxeahqquvhai.supabase.co"
key: str = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJzdWNsd21ra3hlYWhxcXV2aGFpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MjUxNjI0MiwiZXhwIjoyMDg4MDkyMjQyfQ.ShJ9ZHs9hMunAh2riWzLcA2bVclkdCUwkEh8KB-K95M"

try:
    print("Checking schemas on remote Supabase instance...")
    supabase: Client = create_client(url, key)

    print("\n--- leaderboards ---")
    try:
        response = supabase.table("leaderboards").select("*").limit(1).execute()
        print(f"leaderboards exists! Output: {response.data}")
    except Exception as e:
        print(f"Error checking leaderboards: {e}")

    print("\n--- student_analytics ---")
    try:
        response = supabase.table("student_analytics").select("*").limit(1).execute()
        print(f"student_analytics exists! Output: {response.data}")
    except Exception as e:
        print(f"Error checking student_analytics: {e}")

except Exception as e:
    print(f"Failed to initialize client: {e}")
