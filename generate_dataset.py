# generate_dataset.py
import pandas as pd
import numpy as np
import os

# Set seed for reproducibility
np.random.seed(42)
n = 1000

print("Generating synthetic diabetes dataset...")

data = pd.DataFrame({
    'Age': np.random.randint(18, 80, n),
    'BMI': np.round(np.random.normal(27, 5, n), 1),
    'FastingGlucose': np.round(np.random.normal(110, 25, n), 1),
    'HbA1c': np.round(np.random.normal(5.8, 1.0, n), 1),
    'BloodPressure': np.round(np.random.normal(75, 10, n), 1),
    'Cholesterol': np.round(np.random.normal(190, 30, n), 1),
    # Note: PhysicalActivity must be strings for the OneHotEncoder pipeline
    'PhysicalActivity': np.random.choice(['Low', 'Moderate', 'High'], n), 
    'FamilyHistory': np.random.choice([0, 1], n, p=[0.7, 0.3]),
})

# Risk logic (Simplified for demonstration)
risk = (
    (data['FastingGlucose'] > 126).astype(int) +
    (data['HbA1c'] > 6.5).astype(int) +
    (data['BMI'] > 30).astype(int) +
    (data['FamilyHistory'] == 1).astype(int)
)
data['Diabetes'] = (risk >= 2).astype(int)

# Save the file to the root directory
file_path = "my_diabetes_data.csv"
data.to_csv(file_path, index=False)
print(f"✅ Dataset saved as '{file_path}' ({data.shape[0]} rows)")