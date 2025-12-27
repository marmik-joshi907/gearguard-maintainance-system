"""Check database connection and tables"""
import pymysql

# Connect to MySQL
conn = pymysql.connect(
    host='127.0.0.1',
    port=3306,
    user='root',
    password='marmik1409',
    database='gearguard'
)
cursor = conn.cursor()

print("=== Database Check ===\n")

# Show tables
cursor.execute("SHOW TABLES")
tables = cursor.fetchall()
print(f"Tables in gearguard: {[t[0] for t in tables]}")

# Check equipment table
if tables:
    cursor.execute("SELECT COUNT(*) FROM equipment")
    count = cursor.fetchone()[0]
    print(f"\nEquipment count: {count}")
    
    if count > 0:
        cursor.execute("SELECT id, name, category FROM equipment")
        equipment = cursor.fetchall()
        print("\nEquipment entries:")
        for e in equipment:
            print(f"  - ID: {e[0]}, Name: {e[1]}, Category: {e[2]}")
    else:
        print("No equipment in table yet.")

cursor.close()
conn.close()
