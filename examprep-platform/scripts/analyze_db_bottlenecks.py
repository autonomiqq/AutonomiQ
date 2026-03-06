import asyncio
import asyncpg
import argparse
import logging
import sys
import os

from tabulate import tabulate

# Add app config path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from ai_engine.config import settings

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

async def detect_bottlenecks():
    try:
        conn = await asyncpg.connect(settings.DATABASE_URL)
        logger.info(f"Connected to Supabase Postgres Layer: {settings.DATABASE_URL.split('@')[-1]}")
    except Exception as e:
        logger.error(f"Failed to connect to postgres natively: {e}")
        logger.error("Ensure DATABASE_URL is set in .env with the direct connection string, NOT the pooler string, to access pg_stat_statements.")
        return

    try:
        # Check if pg_stat_statements is available
        await conn.execute("CREATE EXTENSION IF NOT EXISTS pg_stat_statements")
        
        # Reset stats to get a clean baseline if requested (usually requires superuser, we skip unless explicit)
        # await conn.execute("SELECT pg_stat_statements_reset()")
        
        logger.info("Extracting top 5 slowest queries by mean execution time...")
        # Get the top 5 slowest queries that have run at least 50 times
        slow_queries = await conn.fetch("""
            SELECT 
                query, 
                calls, 
                total_exec_time / calls AS mean_time_ms, 
                rows,
                100.0 * shared_blks_hit / nullif(shared_blks_hit + shared_blks_read, 0) AS hit_percent
            FROM pg_stat_statements 
            WHERE calls > 50 
              AND query NOT LIKE '%pg_stat%' 
              AND query NOT LIKE '%BEGIN%'
            ORDER BY mean_time_ms DESC 
            LIMIT 5;
        """)

        if not slow_queries:
            logger.info("No queries found meeting criteria (calls > 50). Have you run the load test yet?")
            return

        print("\n--- TOP 5 SLOWEST QUERIES ---")
        table_data = []
        for row in slow_queries:
            q_short = row['query'][:80] + "..." if len(row['query']) > 80 else row['query']
            table_data.append([
                f"{row['mean_time_ms']:.2f} ms",
                row['calls'],
                f"{row['hit_percent']:.1f}%" if row['hit_percent'] else "N/A",
                q_short
            ])
            
        print(tabulate(table_data, headers=["Avg Time", "Calls", "Cache Hit %", "Query Prefix"]))
        
        print("\n--- EXPLAIN ANALYZE ON BOTTLENECKS ---")
        recommendations = []
        for idx, row in enumerate(slow_queries):
            query = row['query']
            
            # Note: EXPLAIN ANALYZE requires actual parameter values. pg_stat_statements uses $1, $2 placeholders.
            # We attempt a basic EXPLAIN (without ANALYZE) to check for Seq Scans.
            try:
                # Basic explain doesn't actually run it, so it's safer
                plan_rows = await conn.fetch(f"EXPLAIN {query.replace('$1', '1').replace('$2', "'test'")}")
                
                plan_text = "\n".join([r[0] for r in plan_rows])
                if "Seq Scan" in plan_text:
                    # Very rudimentary extraction of the table name undergoing Seq Scan
                    lines = plan_text.split('\n')
                    for line in lines:
                        if "Seq Scan on" in line:
                            table = line.split("Seq Scan on ")[1].split(" ")[0]
                            recommendations.append(f"CRITICAL: Sequential scan detected on table `{table}` for query:\n   {query[:100]}...\n   Recommendation: Add an index on the filtering columns used in the WHERE clause.")
            except Exception as e:
                pass # Can't explain parametrized easily without exact types
                
        if recommendations:
            print("\n🚨 INDEX RECOMMENDATIONS 🚨")
            for rec in set(recommendations):
                print(rec)
        else:
            print("\n✅ No obvious missing indexes (Sequential Scans) detected in the top 5 queries.")
            
    except asyncpg.exceptions.InsufficientPrivilegeError:
        logger.error("Your database user does not have permission to read pg_stat_statements. ")
    except Exception as e:
        logger.error(f"Error analyzing database: {e}")
    finally:
        await conn.close()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Analyze Supabase Postgres bottlenecks.")
    parser.parse_args()
    
    asyncio.run(detect_bottlenecks())
