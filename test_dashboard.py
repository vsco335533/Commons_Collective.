import requests
import re
from bs4 import BeautifulSoup

def verify_dashboard():
    # Setup session to keep cookies
    session = requests.Session()
    base_url = "http://127.0.0.1:5000"

    print("1. Attempting to login...")
    response = session.post(f"{base_url}/login", data={
        "username": "admin",
        "password": "admin123"
    })

    if response.status_code == 200 and "Form Submissions" in response.text:
        print("SUCCESS: Logged in and reached the dashboard.")
    else:
        print("FAILURE: Login failed or dashboard not reached.")
        return

    print("2. Parsing the dashboard for our test data...")
    soup = BeautifulSoup(response.text, 'html.parser')
    
    # We submitted PinToPinTester as a declaration
    dec_tab = soup.find(id="Declaration")
    if not dec_tab:
        print("FAILURE: Could not find Declaration tab content in HTML.")
        return

    # Check if our test data is there
    dec_html = str(dec_tab)
    
    if "PinToPinTester" in dec_html and "pin1@test.com" in dec_html:
        print("SUCCESS: Found 'PinToPinTester' in the Declaration tab HTML.")
    else:
        print("FAILURE: 'PinToPinTester' not found in Declaration tab.")

    if "PG_Pin1" in dec_html and "TestOrg" in dec_html:
        print("SUCCESS: Found detailed fields (Declarant Name, Affiliation) in HTML.")
    else:
        print("FAILURE: Some detailed fields were missing.", dec_html)

if __name__ == "__main__":
    verify_dashboard()
