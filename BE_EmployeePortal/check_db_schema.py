import pymssql
import os

def check_columns():
    conn = pymssql.connect(
        server=os.getenv("DB_SERVER", "localhost"),
        user=os.getenv("DB_USER", "sa"),
        password=os.getenv("DB_PASSWORD", "Password123"),
        database="HUMAN_2025"
    )
    cursor = conn.cursor()
    
    print("Columns in Employees:")
    cursor.execute("SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Employees'")
    for row in cursor.fetchall():
        print(f"  {row[0]} ({row[1]})")
        
    print("\nColumns in Dividends:")
    cursor.execute("SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Dividends'")
    for row in cursor.fetchall():
        print(f"  {row[0]} ({row[1]})")
        
    conn.close()

if __name__ == "__main__":
    check_columns()
