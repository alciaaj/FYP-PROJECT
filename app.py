import os
import pickle
import json
import numpy as np
import pandas as pd
import sqlite3 # NEW: Import SQLite module
from flask import Flask, render_template, request, jsonify, url_for

# Initialize Flask App
app = Flask(__name__)

# --- Define Paths ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'backend', 'model', 'model_pipeline.pkl')
METRICS_PATH = os.path.join(BASE_DIR, 'backend', 'model', 'model_metrics.json')
DB_PATH = os.path.join(BASE_DIR, 'backend', 'predictions.db') # NEW: Database path

# --- Global Variables for Model and Metrics ---
model = None
model_metrics = None

# --- NEW: Function to Initialize Database Table ---
def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    # Create predictions table if it doesn't exist
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            Age REAL,
            BMI REAL,
            FastingGlucose REAL,
            HbA1c REAL,
            BloodPressure REAL,
            Cholesterol REAL,
            PhysicalActivity TEXT,
            FamilyHistory TEXT,
            PredictionResult TEXT
        );
    """)
    conn.commit()
    conn.close()
    print(f"SUCCESS: Database initialized at {DB_PATH}")

# --- Function to Load Model and Metrics ---
def load_assets():
    global model, model_metrics
    
    # 1. Load Model Pipeline
    try:
        with open(MODEL_PATH, 'rb') as file:
            model = pickle.load(file)
        print(f"SUCCESS: Model pipeline loaded from {MODEL_PATH}")
    except Exception as e:
        print(f"ERROR: Failed to load model pipeline: {e}")
        model = None
        
    # 2. Load Metrics
    try:
        with open(METRICS_PATH, 'r') as f:
            model_metrics = json.load(f)
        print(f"SUCCESS: Model metrics loaded from {METRICS_PATH}")
    except Exception as e:
        print(f"WARNING: Failed to load model metrics: {e}. Using default/empty metrics.")
        model_metrics = {
            'mean_auc_score': 'N/A',
            'final_accuracy': 'N/A',
            'validation_method': 'N/A',
            'top_features': {}
        }
        
# Load model and metrics when the app starts
load_assets()
init_db() # NEW: Initialize DB table on app startup


# --- Home Route ---
@app.route('/')
def index():
    return render_template('index.html')

# --- About Route ---
@app.route('/about')
def about():
    return render_template('about.html')

# --- Contact Route ---
@app.route('/contact')
def contact():
    return render_template('contact.html')

# --- Model Insights Route ---
@app.route('/model_insights')
def model_insights():
    # Pass the globally loaded metrics to the template
    return render_template('model_insights.html', metrics=model_metrics)

# --- Prediction Route ---
@app.route('/prediction')
def prediction():
    return render_template('prediction.html')

# --- Prediction AJAX Endpoint (UPDATED to Save Data) ---
@app.route('/predict_ajax', methods=['POST'])
def predict_ajax():
    if model is None:
        return jsonify({'error': 'ML Model not available on server.'}), 500

    try:
        data = request.get_json(force=True)
        
        # Define features in the EXACT ORDER expected by the ColumnTransformer/Pipeline
        feature_order = ['Age', 'BMI', 'FastingGlucose', 'HbA1c', 'BloodPressure', 'Cholesterol', 'PhysicalActivity', 'FamilyHistory']
        
        # Create DataFrame from input data, ensuring correct column order and data types
        input_data = pd.DataFrame([data], columns=feature_order)
        
        # Convert numerical fields to numeric type
        for col in ['Age', 'BMI', 'FastingGlucose', 'HbA1c', 'BloodPressure', 'Cholesterol']:
            input_data[col] = pd.to_numeric(input_data[col], errors='coerce')
        
        # Convert categorical fields to object/string type
        for col in ['PhysicalActivity', 'FamilyHistory']:
            input_data[col] = input_data[col].astype(str)
            
        # Make Prediction
        prediction_result = model.predict(input_data)[0]
        
        # Determine label and string result
        if prediction_result == 1:
            label = "Diabetes Detected"
            result_str = "High Risk"
        else:
            label = "No Diabetes Detected"
            result_str = "Low Risk"

        # --- NEW: SAVE PREDICTION TO SQLITE ---
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Data prepared for insertion
        insert_data = (
            data['Age'], 
            data['BMI'], 
            data['FastingGlucose'], 
            data['HbA1c'], 
            data['BloodPressure'], 
            data['Cholesterol'], 
            data['PhysicalActivity'], 
            data['FamilyHistory'], 
            result_str
        )
        
        cursor.execute(
            """INSERT INTO predictions (Age, BMI, FastingGlucose, HbA1c, BloodPressure, Cholesterol, PhysicalActivity, FamilyHistory, PredictionResult) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""", insert_data
        )
        conn.commit()
        conn.close()
        # --- END NEW SAVE LOGIC ---
        
        return jsonify({'label': label, **data})

    except Exception as e:
        print(f"Prediction error: {e}")
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, use_reloader=False)