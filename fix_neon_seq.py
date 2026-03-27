import psycopg2
import os

POSTGRES_URI = os.environ.get('DATABASE_URL', 'postgresql://neondb_owner:npg_rSyUcu1NK2fI@ep-crimson-frog-admhdyzl-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require')

def fix_sequences():
    try:
        conn = psycopg2.connect(POSTGRES_URI)
        cur = conn.cursor()
        
        # Fix admin sequence
        cur.execute("SELECT setval(pg_get_serial_sequence('admin', 'id'), coalesce(max(id), 1), max(id) IS NOT null) FROM admin;")
        # Fix register sequence
        cur.execute("SELECT setval(pg_get_serial_sequence('register', 'id'), coalesce(max(id), 1), max(id) IS NOT null) FROM register;")
        
        conn.commit()
        print("Sequences reset successfully!")
    except Exception as e:
        print(f"Error resetting sequences: {e}")
    finally:
        if 'conn' in locals():
            conn.close()

if __name__ == '__main__':
    fix_sequences()
