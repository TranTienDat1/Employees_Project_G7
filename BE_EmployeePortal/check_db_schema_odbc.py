import pyodbc
import os

def check_columns():
    server = os.getenv("SQLSERVER_HOST", "127.0.0.1")
    database = os.getenv("SQLSERVER_DATABASE", "HUMAN_2025")
    username = os.getenv("SQLSERVER_USER", "sa")
    password = os.getenv("SQLSERVER_PASSWORD", "123456")
    
    conn_str = (
        f"DRIVER={{SQL Server}};"
        f"SERVER={server};"
        f"DATABASE={database};"
        f"UID={username};"
        f"PWD={password};"
    )
    
    try:
        conn = pyodbc.connect(conn_str)
        cursor = conn.cursor()
        
        print("Columns in Dividends:")
        cursor.execute("SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Dividends'")
        for row in cursor.fetchall():
            print(f"  {row[0]} ({row[1]})")
            
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_columns()
