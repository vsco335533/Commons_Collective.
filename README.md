# Commons Collective Website Setup Guide

This guide will help you set up and run the `commonscollective-website` project.

## Recommended Python Version
- **Python 3.8 to 3.10** is recommended. 
- Python 3.10.x (the current system version) has been verified to work with the project's dependencies.

## Setup Instructions

### 1. Create a Virtual Environment
It is highly recommended to use a virtual environment to keep dependencies isolated.

```bash
# Navigate to the project directory
cd /home/mittapellisaikrishna/commonscollective-website

# Create a virtual environment
python3 -m venv venv

# Activate the virtual environment
# On Linux/macOS:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate
```

### 2. Install Dependencies
Install all required packages listed in `requirements.txt`.

```bash
pip install -r requirements.txt
```

### 3. Initialize the Database (If needed)
The project uses SQLite. If `register.db` is missing, you can initialize it by running a python script or directly through the app if it handles creation.

```python
# To initialize manually:
from app import db
db.create_all()
```

### 4. Run the Application
You can run the application directly using `app.py`.

```bash
python app.py
```

The application will start in debug mode and will be accessible at `http://127.0.0.1:5000/`.

## Running with WSGI (Production)
For production environments, you can use `gunicorn` with the provided `wsgi.py`.

```bash
pip install gunicorn
gunicorn --bind 0.0.0.0:8000 wsgi:app
```
# Commons_collective.
# Commons_Collective.
Username: admin
Password: admin123