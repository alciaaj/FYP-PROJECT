import sqlite3
import os

# --- Define Paths ---
# BASE_DIR is the root folder where this script is run (FYP_PROJECT)
BASE_DIR = os.path.dirname(os.path.abspath(__file__)) 
DB_PATH = os.path.join(BASE_DIR, 'backend', 'predictions.db') 

print(f"Checking database at: {DB_PATH}\n")

try:
    # Connect to the database
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # Execute a SELECT statement to fetch all rows
    cursor.execute("SELECT * FROM predictions;")
    rows = cursor.fetchall()
    
    # Get column names
    column_names = [description[0] for description in cursor.description]

    print("--- Database Content: Predictions Table ---")
    print("Columns:", column_names)
    print("-" * 50)
    
    if rows:
        for row in rows:
            print(row)
    else:
        print("The 'predictions' table is currently empty.")

    # Close the connection
    conn.close()

except sqlite3.Error as e:
    print(f"SQLite Error: {e}")
except FileNotFoundError:
    print(f"Error: Database file not found at {DB_PATH}. Ensure app.py ran successfully.")
except Exception as e:
    print(f"An unexpected error occurred: {e}")