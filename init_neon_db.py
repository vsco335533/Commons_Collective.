import os
from app import app, db

# Override the local connection with the Neon connection string
os.environ['DATABASE_URL'] = "postgresql://neondb_owner:npg_rSyUcu1NK2fI@ep-crimson-frog-admhdyzl-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require"
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ['DATABASE_URL']
print(f"Connecting to: {app.config['SQLALCHEMY_DATABASE_URI']}")

with app.app_context():
    print("Creating tables in Neon database...")
    db.create_all()
    print("Tables created successfully!")

    # Verify if the admin user exists
    from app import Admin
    admin_user = Admin.query.filter_by(username='admin').first()
    if not admin_user:
        print("Creating default admin user...")
        new_admin = Admin(username='admin')
        new_admin.set_password('admin123')  # You can change this later
        db.session.add(new_admin)
        db.session.commit()
        print("Admin user created! Login with username: admin, password: admin123")
    else:
        print("Admin user already exists.")
    
    print("Neon database initialization complete!")
