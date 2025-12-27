"""Check database on port 3307"""
import pymysql

# Connect to MySQL on port 3307
conn = pymysql.connect(
    host='127.0.0.1',
    port=3307,
    user='root',
    password='marmik1409',
    database='gearguard'
)
cursor = conn.cursor()

print("=== Connected to port 3307 ===\n")

# Show tables
cursor.execute("SHOW TABLES")
tables = cursor.fetchall()
print(f"Tables: {[t[0] for t in tables]}")

# Check equipment count
if tables:
    try:
        cursor.execute("SELECT COUNT(*) FROM equipment")
        count = cursor.fetchone()[0]
        print(f"\nEquipment count: {count}")
    except Exception as e:
        print(f"Error reading equipment: {e}")

cursor.close()
conn.close()
