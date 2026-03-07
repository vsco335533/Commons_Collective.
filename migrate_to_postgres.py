import sqlite3
import psycopg2
from psycopg2.extras import RealDictCursor
import os

# Configuration - Update these with your real PostgreSQL credentials
SQLITE_DB = 'register.db' # Adjust path if needed
POSTGRES_URI = os.environ.get('DATABASE_URL', 'postgresql://user:password@localhost/dbname')

def migrate():
    print(f"Connecting to SQLite: {SQLITE_DB}")
    sqlite_conn = sqlite3.connect(SQLITE_DB)
    sqlite_conn.row_factory = sqlite3.Row
    sqlite_cur = sqlite_conn.cursor()

    print(f"Connecting to Postgres...")
    try:
        # Add a timeout to the connection attempt
        pg_conn = psycopg2.connect(POSTGRES_URI, connect_timeout=10)
        pg_cur = pg_conn.cursor()
        print("Connected to Postgres successfully.")
    except Exception as e:
        print(f"Failed to connect to Postgres: {e}")
        return

    # 1. Create tables in Postgres if they don't exist
    print("Ensuring tables exist in Postgres...")
    try:
        pg_cur.execute("""
        CREATE TABLE IF NOT EXISTS admin (
            id SERIAL PRIMARY KEY,
            username VARCHAR(50) UNIQUE NOT NULL,
            password_hash VARCHAR(128)
        );
        """)
        pg_cur.execute("""
        CREATE TABLE IF NOT EXISTS register (
            id SERIAL PRIMARY KEY,
            name VARCHAR(50),
            email VARCHAR(50),
            phone VARCHAR(20),
            college_name VARCHAR(100),
            location VARCHAR(100),
            how_did_you_know VARCHAR(100),
            say_something TEXT,
            source VARCHAR(50),
            extra_data TEXT
        );
        """)
        pg_conn.commit()
        print("Table existence verified.")
    except Exception as e:
        print(f"Error creating tables: {e}")
        pg_conn.rollback()
        return

    # 2. Migrate Admin
    print("Fetching Admins from SQLite...")
    sqlite_cur.execute("SELECT * FROM admin")
    admins = sqlite_cur.fetchall()
    print(f"Found {len(admins)} admins. Starting migration...")
    for admin in admins:
        try:
            pg_cur.execute(
                "INSERT INTO admin (id, username, password_hash) VALUES (%s, %s, %s) ON CONFLICT (username) DO NOTHING",
                (admin['id'], admin['username'], admin['password_hash'])
            )
            print(f"Migrated admin: {admin['username']}")
        except Exception as e:
            print(f"Error migrating admin {admin['username']}: {e}")
    
    # 3. Migrate Register
    print("Fetching Register entries from SQLite...")
    sqlite_cur.execute("SELECT * FROM register")
    registers = sqlite_cur.fetchall()
    print(f"Found {len(registers)} register entries. Starting migration...")
    for reg in registers:
        try:
            pg_cur.execute(
                "INSERT INTO register (id, name, email, phone, college_name, location, how_did_you_know, say_something, source, extra_data) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s) ON CONFLICT (id) DO NOTHING",
                (reg['id'], reg['name'], reg['email'], reg['phone'], reg['college_name'], reg['location'], reg['how_did_you_know'], reg['say_something'], reg['source'], reg['extra_data'])
            )
            print(f"Migrated register entry ID: {reg['id']}")
        except Exception as e:
            print(f"Error migrating register entry ID {reg['id']}: {e}")

    pg_conn.commit()
    print("Migration completed successfully!")

    sqlite_conn.close()
    pg_conn.close()

if __name__ == "__main__":
    migrate()
