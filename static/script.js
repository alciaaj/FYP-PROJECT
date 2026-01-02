// @ts-nocheck 
// This line prevents false TypeScript errors in VS Code.

// --- 1. LANGUAGE CONSTANTS: Dynamic Translation Data ---
// This object holds all user-facing text for dynamic generation.
const MESSAGES = {
    'EN': {
        RISK_DETECTED: 'High Diabetes Risk Detected.',
        RISK_ADVICE: 'Consult a health professional promptly.',
        NO_RISK: 'No Diabetes Detected.',
        NO_RISK_ADVICE: 'Maintain your current healthy lifestyle!',
        PRINT_SUMMARY: 'Print Summary',
        SYMPTOMS_TITLE: 'Common Diabetes Symptoms',
        SYMPTOMS: [
            "Increased thirst and dry mouth (feeling very thirsty)",
            "Frequent need to urinate (peeing often)",
            "Unexplained weight loss (losing weight without trying)",
            "Fatigue or lack of energy (feeling very tired)",
            "Blurred vision or eye problems",
            "Slow-healing cuts or sores",
            "Tingling or numbness in hands or feet"
        ],
        NEXT_STEPS_TITLE: 'Immediate Clinical Next Steps',
        PREVENTION_TITLE: 'Proactive Health Maintenance',
        PREVENTION_STEPS: [
            "Consultation: Immediately schedule a follow-up appointment with a physician.",
            "Confirmatory Tests: Ask for a comprehensive blood panel (OGTT, repeated FBG).",
            "Lifestyle Modifications: Start aggressive changes to diet and physical activity immediately."
        ],
        HEALTH_STEPS: [
            "Prevention is Key: Continue your current healthy habits.",
            "Annual Screening: Schedule regular annual health check-ups.",
            "Monitor: Track changes in BMI, fasting glucose, and blood pressure."
        ],
        ASSESSMENT_DATE: 'Assessment Date',
        RISK_SCORE_TITLE: 'Calculated Risk Score',
        CONTRIBUTION_TITLE: 'Feature Contribution Analysis',
        CONTRIBUTION_INFO: 'Features listed below are those that strongly influenced this specific prediction result. Scores are based on global model importance.',
        RISK_SCORE_LABEL: 'Predicted Risk of Diabetes:',
    },
    'MY': {
        RISK_DETECTED: 'Risiko Diabetes Tinggi Dikesan.',
        RISK_ADVICE: 'Sila berjumpa profesional kesihatan dengan segera.',
        NO_RISK: 'Tiada Diabetes Dikesan.',
        NO_RISK_ADVICE: 'Kekalkan gaya hidup sihat anda!',
        PRINT_SUMMARY: 'Cetak Ringkasan',
        SYMPTOMS_TITLE: 'Gejala Diabetes Yang Biasa',
        SYMPTOMS: [
            "Peningkatan rasa dahaga dan mulut kering (terasa sangat dahaga)",
            "Kerap membuang air kecil (membuang air kecil dengan kerap)",
            "Penurunan berat badan yang tidak dapat dijelaskan (berat badan turun tanpa mencuba)",
            "Keletihan atau kekurangan tenaga (terasa sangat letih)",
            "Penglihatan kabur atau masalah mata",
            "Luka atau kudis lambat sembuh",
            "Rasa mencucuk atau kebas di tangan atau kaki"
        ],
        NEXT_STEPS_TITLE: 'Langkah Seterusnya Dengan Segera',
        PREVENTION_TITLE: 'Penyelenggaraan Kesihatan Proaktif',
        PREVENTION_STEPS: [
            "Perundingan: Segera jadualkan janji temu susulan dengan doktor atau ahli endokrinologi.",
            "Ujian Pengesahan: Minta panel darah yang komprehensif (OGTT, FBG berulang).",
            "Pengubahsuaian Gaya Hidup: Mulakan perubahan agresif pada diet dan senaman dengan segera."
        ],
        HEALTH_STEPS: [
            "Pencegahan Adalah Kunci: Teruskan tabiat sihat anda.",
            "Saringan Tahunan: Jadualkan pemeriksaan kesihatan tahunan yang kerap.",
            "Pantau: Jejaki perubahan BMI, glukosa puasa, dan tekanan darah."
        ],
        ASSESSMENT_DATE: 'Tarikh Penilaian',
        RISK_SCORE_TITLE: 'Skor Risiko Terkira',
        CONTRIBUTION_TITLE: 'Analisis Sumbangan Ciri',
        CONTRIBUTION_INFO: 'Ciri-ciri yang disenaraikan di bawah adalah yang paling mempengaruhi keputusan ramalan khusus ini. Skor berdasarkan kepentingan model global.',
        RISK_SCORE_LABEL: 'Ramalan Risiko Diabetes:',
    }
};

document.addEventListener("DOMContentLoaded", function () {
    // --- 2. Element Initialization ---
    const form = document.getElementById("diabetesForm");
    const resultDiv = document.getElementById("result");
    const printReceipt = document.getElementById("receipt"); 
    const loadingDiv = document.getElementById("loading"); 
    const submitBtn = document.getElementById("submitBtn");
    const printReceiptContent = document.getElementById("printReceipt");

    const inputFields = document.querySelectorAll(".field input, .field select");
    
    // --- 3. Utility Functions ---
    
    // Function to create a fully bilingual HTML span
    function createBilingualSpan(enText, myText, icon = '') {
        return `<span class="lang-en">${icon} ${enText}</span><span class="lang-my" style="display:none;">${icon} ${myText}</span>`;
    }
    
    // Function to create a bilingual list item (li)
    function createBilingualListItem(enText, myText, icon = '') {
        return `<li>${createBilingualSpan(enText, myText, icon)}</li>`;
    }

    // --- 4. UI Setup (Standard functionality, including dark mode check) ---
    
    // Tooltip Functionality
    inputFields.forEach(input => { 
        input.addEventListener("focus", () => {
            const tooltip = input.parentElement.querySelector(".tooltip");
            if (tooltip) tooltip.style.display = "block";
        });
        input.addEventListener("blur", () => {
            const tooltip = input.parentElement.querySelector(".tooltip");
            if (tooltip) tooltip.style.display = "none";
        });
    });

    // Language Toggle Setup
    const langToggleBtn = document.getElementById("langToggleBtn");
    if (langToggleBtn) { 
        let isMalay = localStorage.getItem('lang-my-active') === 'true';
        if (isMalay) {
            document.body.classList.add("lang-my-active"); 
        }
        document.querySelectorAll(".lang-en").forEach(el => el.style.display = isMalay ? "none" : "block"); 
        document.querySelectorAll(".lang-my").forEach(el => el.style.display = isMalay ? "block" : "none"); 

        langToggleBtn.addEventListener("click", () => {
            isMalay = document.body.classList.toggle("lang-my-active");
            localStorage.setItem('lang-my-active', isMalay);
            document.querySelectorAll(".lang-en").forEach(el => el.style.display = isMalay ? "none" : "block");
            document.querySelectorAll(".lang-my").forEach(el => el.style.display = isMalay ? "block" : "none");
        }); 
    }

    // Dark Mode Toggle Setup (Crucial for prediction page)
    const darkModeBtn = document.getElementById("darkModeBtn");
    if (darkModeBtn) { 
        if (localStorage.getItem('theme') === 'dark') {
            document.body.classList.add('dark-mode'); 
        }

        darkModeBtn.addEventListener("click", () => {
            document.body.classList.toggle("dark-mode"); 
            if (document.body.classList.contains('dark-mode')) {
                localStorage.setItem('theme', 'dark');
            } else {
                localStorage.setItem('theme', 'light');
            }
        }); 
    }

    // Back to Top Button (omitted for brevity)

    // Client-Side Input Validation Function (omitted for brevity)
    function validateInputs() {
        const age = parseFloat(document.getElementById("Age")?.value);
        const bmi = parseFloat(document.getElementById("BMI")?.value);
        const glucose = parseFloat(document.getElementById("FastingGlucose")?.value);
        const hba1c = parseFloat(document.getElementById("HbA1c")?.value);
        const bp = parseFloat(document.getElementById("BloodPressure")?.value);
        const chol = parseFloat(document.getElementById("Cholesterol")?.value);

        let messages = [];
        if (isNaN(age) || age < 18 || age > 100) { messages.push("Age must be between 18 and 100."); }
        if (isNaN(bmi) || bmi < 15 || bmi > 60) { messages.push("BMI should be between 15.0 and 60.0."); }
        if (isNaN(glucose) || glucose < 50 || glucose > 400) { messages.push("Fasting Glucose (50-400 mg/dL) seems unusual."); }
        if (isNaN(hba1c) || hba1c < 4.0 || hba1c > 15.0) { messages.push("HbA1c (%): Value should be between 4.0 and 15.0."); }
        if (isNaN(bp) || bp < 60 || bp > 140) { messages.push("Systolic Blood Pressure (60-140 mmHg) seems unusual. Please enter the Systolic reading."); }
        if (isNaN(chol) || chol < 100 || chol > 400) { messages.push("Cholesterol (100-400 mg/dL) seems unusual."); }
        return messages;
    }


    // --- 5. Form Submission Logic ---
    if (form) { 
        form.addEventListener("submit", function (e) {
            e.preventDefault();

            const validationErrors = validateInputs();
            if (validationErrors.length > 0) {
                alert("Input Errors:\n" + validationErrors.join("\n"));
                return;
            }

            // Set loading state
            resultDiv.className = "result-box hidden";
            resultDiv.style.display = "none";
            if (printReceipt) printReceipt.style.display = 'none'; 
            if (loadingDiv) loadingDiv.style.display = "block";
            if (submitBtn) submitBtn.disabled = true;

            const formData = new FormData(form);
            const data = {};
            for (let [key, value] of formData.entries()) {
                data[key] = value;
            }
            
            // Fetch request to Flask backend
            fetch("/predict_ajax", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            })
            .then(async response => {
                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({})); 
                    throw new Error(errorData.message || "Server returned a non-OK status.");
                }
                
                const responseData = await response.json(); 
                const isDiabetes = responseData.label === "Diabetes Detected"; 
                const printButtonId = 'finalPrintBtn';
                const assessmentTime = new Date().toLocaleString(); 
                const featureContributions = responseData.feature_contributions || {};
                const riskScore = responseData.risk_score || 'N/A';

                const isMalay = document.body.classList.contains('lang-my-active');
                const langEN = 'EN';
                const langMY = 'MY';
                
                // --- Feature Contribution Display Block ---
                // Sort features by contribution score descending
                const sortedFeatures = Object.entries(featureContributions)
                    .sort(([, a], [, b]) => b - a);

                const contributionListHTML = sortedFeatures.map(([feature, score]) => {
                    const featureNameEN = feature.replace('PhysicalActivity', 'Physical Activity').replace('FamilyHistory', 'Family History');
                    const featureNameMY = feature.replace('PhysicalActivity', 'Aktiviti Fizikal').replace('FamilyHistory', 'Sejarah Keluarga');
                    
                    return `
                        <li>
                            <span class="importance-score">${score > 0.05 ? '⭐' : ''} ${score.toFixed(4)}</span>
                            ${createBilingualSpan(`Contribution score for <strong>${featureNameEN}</strong>.`, `Skor sumbangan untuk <strong>${featureNameMY}</strong>.`)}
                        </li>
                    `;
                }).join('');
                
                const contributionBlock = `
                    <div class="receipt-section">
                        <h3>${createBilingualSpan(MESSAGES[langEN].RISK_SCORE_TITLE, MESSAGES[langMY].RISK_SCORE_TITLE)}</h3>
                        <p class="diagnosis-status" style="border-left: 5px solid ${isDiabetes ? '#d32f2f' : '#388e3c'};">
                            <strong>${createBilingualSpan(MESSAGES[langEN].RISK_SCORE_LABEL, MESSAGES[langMY].RISK_SCORE_LABEL)}</strong> 
                            <span style="font-size: 1.4em;">${riskScore}%</span>
                        </p>
                    </div>
                    <div class="receipt-section">
                        <h3>${createBilingualSpan(MESSAGES[langEN].CONTRIBUTION_TITLE, MESSAGES[langMY].CONTRIBUTION_TITLE)}</h3>
                        <p class="tooltip-info">
                            ${createBilingualSpan(MESSAGES[langEN].CONTRIBUTION_INFO, MESSAGES[langMY].CONTRIBUTION_INFO)}
                        </p>
                        <ul class="info-list">
                            ${contributionListHTML}
                        </ul>
                    </div>
                `;
                
                // Patient Data Block
                const patientInfoBlock = `
                    <div class="receipt-section">
                        <h3>${createBilingualSpan('Patient Data', 'Data Pesakit')}</h3>
                        <p><strong>${createBilingualSpan('Age:', 'Umur:')}</strong> ${responseData.Age}</p>
                        <p><strong>${createBilingualSpan('BMI:', 'BMI:')}</strong> ${responseData.BMI}</p>
                        <p><strong>${createBilingualSpan('Fasting Glucose:', 'Glukosa Puasa:')}</strong> ${responseData.FastingGlucose} mg/dL</p>
                        <p><strong>${createBilingualSpan('HbA1c:', 'HbA1c:')}</strong> ${responseData.HbA1c}%</p>
                        <p><strong>${createBilingualSpan('Blood Pressure:', 'Tekanan Darah:')}</strong> ${responseData.BloodPressure} mmHg</p>
                        <p><strong>${createBilingualSpan('Cholesterol:', 'Kolesterol:')}</strong> ${responseData.Cholesterol} mg/dL</p>
                        <p><strong>${createBilingualSpan('Physical Activity:', 'Aktiviti Fizikal:')}</strong> ${responseData.PhysicalActivity}</p>
                        <p><strong>${createBilingualSpan('Family History:', 'Sejarah Keluarga:')}</strong> ${responseData.FamilyHistory === '1' ? createBilingualSpan('Yes', 'Ya') : createBilingualSpan('No', 'Tidak')}</p>
                    </div>
                `;
                let adviceBlock = '';
                let diagnosisMessage = '';

                if (isDiabetes) {
                    // High Risk / Diabetes Detected
                    diagnosisMessage = `
                        <p class="diagnosis-status success-color">
                            ${createBilingualSpan('🚨 High Risk / Diabetes Detected', '🚨 Risiko Tinggi / Diabetes Dikesan')}
                        </p>
                    `;
                    
                    // Generate fully translated lists for NEXT STEPS and SYMPTOMS
                    const preventionStepsHTML = MESSAGES[langEN].PREVENTION_STEPS.map((enText, index) => {
                        return createBilingualListItem(enText, MESSAGES[langMY].PREVENTION_STEPS[index], '⚠️');
                    }).join('');

                    const symptomListHTML = MESSAGES[langEN].SYMPTOMS.map((enText, index) => {
                        return createBilingualListItem(enText, MESSAGES[langMY].SYMPTOMS[index], '⚠️');
                    }).join('');


                    adviceBlock = `
                        <div class="receipt-section advice-warning">
                            <h3>${createBilingualSpan(MESSAGES[langEN].NEXT_STEPS_TITLE, MESSAGES[langMY].NEXT_STEPS_TITLE)}</h3>
                            <ul>${preventionStepsHTML}</ul>
                        </div>
                        
                        <div class="receipt-section advice-warning">
                            <h3>${createBilingualSpan(MESSAGES[langEN].SYMPTOMS_TITLE, MESSAGES[langMY].SYMPTOMS_TITLE)}</h3>
                            <p>${createBilingualSpan('If you experience any of these, contact your doctor immediately.', 'Jika anda mengalami mana-mana gejala ini, hubungi doktor anda dengan segera.')}</p>
                            <ul>${symptomListHTML}</ul>
                        </div>
                    `;
                    
                    resultDiv.classList.add("success");
                    resultDiv.innerHTML = `<p><strong>🟢 ${createBilingualSpan(MESSAGES[langEN].RISK_DETECTED, MESSAGES[langMY].RISK_DETECTED)}</strong> ${createBilingualSpan(MESSAGES[langEN].RISK_ADVICE, MESSAGES[langMY].RISK_ADVICE)}</p>
                        <button class="print-button" id="${printButtonId}">🖨️ ${createBilingualSpan(MESSAGES[langEN].PRINT_SUMMARY, MESSAGES[langMY].PRINT_SUMMARY)}</button>
                    `;
                } else {
                    // Low Risk / No Diabetes Detected
                    diagnosisMessage = `
                        <p class="diagnosis-status low-risk-color">
                            ${createBilingualSpan('✅ Low Risk / No Diabetes Detected', '✅ Risiko Rendah / Tiada Diabetes Dikesan')}
                        </p>
                    `;
                    
                    const healthStepsHTML = MESSAGES[langEN].HEALTH_STEPS.map((enText, index) => {
                        return createBilingualListItem(enText, MESSAGES[langMY].HEALTH_STEPS[index], '✔️');
                    }).join('');

                    adviceBlock = `
                        <div class="receipt-section advice-success">
                            <h3>${createBilingualSpan(MESSAGES[langEN].PREVENTION_TITLE, MESSAGES[langMY].PREVENTION_TITLE)}</h3>
                            <ul>${healthStepsHTML}</ul>
                            <p class="mt-2">${createBilingualSpan('<strong>Warning:</strong> Risk factors can change. Continue monitoring your health biomarkers annually.', '<strong>Amaran:</strong> Faktor risiko boleh berubah. Terus pantau biomarker kesihatan anda setiap tahun.')}</p>
                        </div>
                    `;
                    
                    resultDiv.classList.add("warning"); 
                    resultDiv.innerHTML = `<p><strong>🟡 ${createBilingualSpan(MESSAGES[langEN].NO_RISK, MESSAGES[langMY].NO_RISK)}</strong> ${createBilingualSpan(MESSAGES[langEN].NO_RISK_ADVICE, MESSAGES[langMY].NO_RISK_ADVICE)}</p>
                        <button class="print-button" id="${printButtonId}">🖨️ ${createBilingualSpan(MESSAGES[langEN].PRINT_SUMMARY, MESSAGES[langMY].PRINT_SUMMARY)}</button>
                    `;
                }
                
                // Assemble the final professional receipt
                if (printReceiptContent) {
                    printReceiptContent.innerHTML = `
                        <div class="receipt-header">
                            <h2>${createBilingualSpan('DIABETES RISK ASSESSMENT SUMMARY', 'RINGKASAN PENILAIAN RISIKO DIABETES')}</h2>
                        </div>
                        <div class="receipt-section">
                            <p><strong>${createBilingualSpan(MESSAGES[langEN].ASSESSMENT_DATE + ':', MESSAGES[langMY].ASSESSMENT_DATE + ':')}</strong> ${assessmentTime}</p>
                            <h3>${createBilingualSpan('Diagnosis Status', 'Status Diagnosis')}</h3>
                            ${diagnosisMessage}
                        </div>
                        ${contributionBlock}
                        ${patientInfoBlock}
                        ${adviceBlock}
                        <div class="receipt-footer">
                            <p><strong>${createBilingualSpan('DISCLAIMER:', 'PENAFIAN:')}</strong> ${createBilingualSpan('This prediction is for informational purposes and does not replace professional medical diagnosis.', 'Ramalan ini adalah untuk tujuan maklumat dan tidak menggantikan diagnosis perubatan profesional.')}</p>
                        </div>
                    `; 
                    // CRITICAL FIX: Manually re-apply visibility after dynamic content injection
                    const isDarkMode = document.body.classList.contains('dark-mode');
                    const langActive = document.body.classList.contains('lang-my-active');

                    // Re-run language check for newly injected content
                    document.querySelectorAll(".lang-en").forEach(el => el.style.display = langActive ? "none" : "inline");
                    document.querySelectorAll(".lang-my").forEach(el => el.style.display = langActive ? "inline" : "none");


                    printReceipt.style.display = 'block'; 
                }

                // Attach the print listener
                const finalPrintBtn = document.getElementById(printButtonId);
                if(finalPrintBtn) {
                    finalPrintBtn.addEventListener('click', () => { window.print(); });
                }

                // Show the main result box
                resultDiv.classList.remove("hidden");
                resultDiv.style.display = "block";

            })
            .catch(error => {
                // Final comprehensive error handling
                resultDiv.className = "result-box error";
                resultDiv.style.display = "block";
                resultDiv.innerHTML = `
                    <div class="error-banner">
                        <span class="error-icon">❌</span>
                        <span class="error-text"><strong>Error:</strong> Failed to get prediction. Check inputs and ensure the Flask server is running. (${error.message || 'Unknown server error'})</span>
                    </div>
                `; 
                if (printReceipt) printReceipt.style.display = 'none'; // Hide receipt on failure
                console.error("Prediction error:", error); 
            })
            .finally(() => {
                // Cleanup
                if (loadingDiv) loadingDiv.style.display = "none";
                if (submitBtn) submitBtn.disabled = false;
            });
        });
    }
});