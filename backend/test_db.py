"""Test MySQL connection directly"""
import pymysql

try:
    # Test connection without specifying database first
    print("Testing connection to MySQL server...")
    conn = pymysql.connect(
        host='127.0.0.1',
        port=3306,
        user='root',
        password='marmik1409'
    )
    print("✓ Connected to MySQL server!")
    
    cursor = conn.cursor()
    cursor.execute("SHOW DATABASES")
    databases = cursor.fetchall()
    print("\nAvailable databases:")
    for db in databases:
        print(f"  - {db[0]}")
    
    # Try to use gearguard
    print("\nTrying to use 'gearguard' database...")
    cursor.execute("USE gearguard")
    print("✓ Successfully selected gearguard database!")
    
    cursor.close()
    conn.close()
    print("\n✅ All tests passed! Connection is working.")
    
except Exception as e:
    print(f"\n❌ Error: {e}")
