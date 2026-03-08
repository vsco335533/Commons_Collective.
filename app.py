from flask import Flask
from flask import render_template,request
from flask_sqlalchemy import SQLAlchemy

from werkzeug.security import generate_password_hash, check_password_hash

import os

app = Flask(__name__)
app.config['SECRET_KEY'] ="hi"
# Use PostgreSQL if DATABASE_URL is set, otherwise fallback to SQLite
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL', 'sqlite:///instance/register.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy()
db.init_app(app)

class Admin(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    password_hash = db.Column(db.String(128))

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

class Register(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50))
    email = db.Column(db.String(50))
    phone = db.Column(db.String(20))
    college_name = db.Column(db.String(100))
    location = db.Column(db.String(100))
    how_did_you_know = db.Column(db.String(100))
    say_something = db.Column(db.Text)
    source = db.Column(db.String(50), default='joinus')
    extra_data = db.Column(db.Text) # JSON field for additional form metadata

    def __repr__(self):
        return f"Register('{self.name}', '{self.email}')"

from views import main as main_blueprint
app.register_blueprint(main_blueprint)

if __name__=='__main__':
    app.run(debug=True)