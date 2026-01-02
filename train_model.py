import pandas as pd
import numpy as np
import pickle
import os
import json
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import roc_auc_score, accuracy_score

# --- Define Paths ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, 'backend', 'model', 'my_diabetes_data.csv')
MODEL_PATH = os.path.join(BASE_DIR, 'backend', 'model', 'model_pipeline.pkl')
METRICS_PATH = os.path.join(BASE_DIR, 'backend', 'model', 'model_metrics.json')

print(f"Attempting to load data from: {DATA_PATH}")

# --- 1. Data Loading ---
try:
    df = pd.read_csv(DATA_PATH)
    print("Data loaded successfully.")
except FileNotFoundError:
    print(f"\nFATAL ERROR: Data file not found at {DATA_PATH}.")
    print("Please ensure generate_dataset.py has been run and created the CSV file in the 'backend/model/' directory.")
    exit()

# --- 1.1 Target Column Check (CORRECTED NAME) ---
if 'Diabetes' not in df.columns:
    print("\nFATAL ERROR: The 'Diabetes' column was not found in the loaded data.")
    print("Available columns:", df.columns.tolist())
    exit()

# Separate features (X) and target (y)
# CRITICAL FIX: Use 'Diabetes' instead of 'Outcome'
X = df.drop('Diabetes', axis=1)
y = df['Diabetes'] 

# Define columns by type
numerical_features = ['Age', 'BMI', 'FastingGlucose', 'HbA1c', 'BloodPressure', 'Cholesterol']
categorical_features = ['PhysicalActivity', 'FamilyHistory']

# --- 2. Preprocessing Pipeline ---
# Create a robust preprocessing pipeline using ColumnTransformer
preprocessor = ColumnTransformer(
    transformers=[
        ('num', StandardScaler(), numerical_features),
        ('cat', OneHotEncoder(handle_unknown='ignore'), categorical_features)
    ],
    remainder='passthrough'
)

# --- 3. Model Definition ---
# Use the proven Random Forest Classifier
model = RandomForestClassifier(n_estimators=100, random_state=42)

# Create the full pipeline: Preprocessor + Model
pipeline = Pipeline(steps=[
    ('preprocessor', preprocessor),
    ('classifier', model)
])

# --- 4. Model Training and Evaluation (Cross-Validation) ---
print("Training model and performing cross-validation...")
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
auc_scores = cross_val_score(pipeline, X, y, cv=cv, scoring='roc_auc')

# Train the final model on the entire dataset
pipeline.fit(X, y)
y_pred = pipeline.predict(X)

# Calculate final metrics for saving
mean_auc = np.mean(auc_scores)
final_accuracy = accuracy_score(y, y_pred)

# --- 5. Extract Feature Importance ---
feature_importances = pipeline.named_steps['classifier'].feature_importances_
feature_names_out = (
    numerical_features + 
    list(pipeline.named_steps['preprocessor'].named_transformers_['cat'].get_feature_names_out(categorical_features))
)

# Combine names and scores, then sort
feature_importance_df = pd.DataFrame({
    'feature': feature_names_out,
    'importance': feature_importances
})
feature_importance_df['feature'] = feature_importance_df['feature'].str.replace('cat__', '', regex=False)
feature_importance_df['feature'] = feature_importance_df['feature'].apply(lambda x: x.split('_')[0])

# Group by the original feature name and sum the importance (for categorical variables)
final_importance = feature_importance_df.groupby('feature')['importance'].sum().sort_values(ascending=False).head(5)

# --- 6. Saving Model and Metrics ---

# Save the Pipeline (model_pipeline.pkl)
MODEL_SAVE_PATH = os.path.join(BASE_DIR, 'backend', 'model', 'model_pipeline.pkl')
with open(MODEL_SAVE_PATH, 'wb') as file:
    pickle.dump(pipeline, file)

print(f"\n✅ Model Pipeline saved successfully to: {MODEL_SAVE_PATH}")

# Prepare and Save Metrics (model_metrics.json)
METRICS_SAVE_PATH = os.path.join(BASE_DIR, 'backend', 'model', 'model_metrics.json')
metrics_data = {
    'mean_auc_score': round(mean_auc, 4),
    'final_accuracy': round(final_accuracy, 4),
    'validation_method': "5-Fold Stratified Cross-Validation",
    'top_features': final_importance.apply(lambda x: round(x, 4)).to_dict()
}

with open(METRICS_SAVE_PATH, 'w') as f:
    json.dump(metrics_data, f, indent=4)

print(f"✅ Metrics saved successfully to: {METRICS_SAVE_PATH}")
print(f"Mean AUC Score (5-Fold CV): {metrics_data['mean_auc_score']}")
print("Top 5 Features:", metrics_data['top_features'])