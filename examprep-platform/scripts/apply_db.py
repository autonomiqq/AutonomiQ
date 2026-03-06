import asyncio
import asyncpg
import os
import socket
import urllib.parse

hostname = 'db.rsuclwmkkxeahqquvhai.supabase.co'
ipv4 = socket.gethostbyname(hostname)
password = urllib.parse.quote("[K8h+n%-&a#jrpuN]", safe="")

URL = f"postgresql://postgres:{password}@{ipv4}:5432/postgres"

async def run():
    try:
        print(f"Connecting to {URL.replace(password, '***')}...")
        conn = await asyncpg.connect(URL)
        print("Connected to Supabase Postgres successfully.")
        
        migration_files = [
            "/app/migrations/20240303000000_initial_schema.sql",
            "/app/migrations/20240303000001_rls_and_indexes.sql",
            "/app/migrations/20240303000002_realtime_and_triggers.sql",
            "/app/migrations/20240303000003_student_analytics.sql"
        ]
        
        for f in migration_files:
            if os.path.exists(f):
                print(f"Applying {os.path.basename(f)}...")
                with open(f, "r", encoding="utf-8") as file:
                    sql = file.read()
                    try:
                        await conn.execute(sql)
                        print(f"Success for {f}")
                    except Exception as e:
                        print(f"Warning/Error executing {f}: {e}")
            else:
                print(f"File not found: {f}")
                
        await conn.close()
    except Exception as e:
        print(f"Connection failed: {e}")

asyncio.run(run())
