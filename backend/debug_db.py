"""Debug database connection - show ALL databases and which one has data"""
import pymysql

# Connect without specifying database first
conn = pymysql.connect(
    host='127.0.0.1',
    port=3306,
    user='root',
    password='marmik1409'
)
cursor = conn.cursor()

print("=== All Databases ===")
cursor.execute("SHOW DATABASES")
databases = cursor.fetchall()
for db in databases:
    print(f"  - {db[0]}")

print("\n=== Checking each database for 'equipment' table ===")
for db in databases:
    db_name = db[0]
    if db_name in ['information_schema', 'mysql', 'performance_schema', 'sys']:
        continue
    try:
        cursor.execute(f"USE `{db_name}`")
        cursor.execute("SHOW TABLES LIKE 'equipment'")
        if cursor.fetchone():
            cursor.execute("SELECT COUNT(*) FROM equipment")
            count = cursor.fetchone()[0]
            print(f"\n  Database '{db_name}' has 'equipment' table with {count} rows")
            if count > 0:
                cursor.execute("SELECT id, name FROM equipment LIMIT 5")
                rows = cursor.fetchall()
                for row in rows:
                    print(f"    - ID: {row[0]}, Name: {row[1]}")
    except Exception as e:
        print(f"  Error checking {db_name}: {e}")

cursor.close()
conn.close()
