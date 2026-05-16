import sqlite3
conn = sqlite3.connect('auth.db')
cursor = conn.cursor()
cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
print("Tables:", cursor.fetchall())
for table in ['Users', 'Roles', 'Logs']:
    try:
        cursor.execute(f"PRAGMA table_info({table});")
        print(f"Schema for {table}:", cursor.fetchall())
    except Exception as e:
        print(f"Error checking {table}: {e}")
conn.close()
