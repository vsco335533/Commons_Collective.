import psycopg2
import os

POSTGRES_URI = os.environ.get('DATABASE_URL', 'postgresql://postgres:123456@127.0.0.1:5432/Commons_Collective')

def verify():
    try:
        conn = psycopg2.connect(POSTGRES_URI)
        cur = conn.cursor()
        cur.execute("SELECT id, name, email, source FROM register ORDER BY id DESC LIMIT 5;")
        rows = cur.fetchall()
        print("--- LATEST REGISTRATIONS ---")
        for r in rows:
            print(f"ID {r[0]}: {r[1]} ({r[2]}) - Source: {r[3]}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    verify()
