// ProblemSolus - Main JavaScript functionality
document.addEventListener('DOMContentLoaded', function() {
    
    // Auto-calculate revenue potential
    function calculateRevenue() {
        const nbClients = parseFloat(document.getElementById('nbClients').value) || 0;
        const prixMoyen = parseFloat(document.getElementById('prixMoyen').value) || 0;
        const tauxAdoption = parseFloat(document.getElementById('tauxAdoption').value) || 0;
        
        const revenus = Math.round(nbClients * prixMoyen * (tauxAdoption / 100));
        document.getElementById('revenus').value = revenus;
    }
    
    // Add event listeners for revenue calculation
    document.getElementById('nbClients').addEventListener('input', calculateRevenue);
    document.getElementById('prixMoyen').addEventListener('input', calculateRevenue);
    document.getElementById('tauxAdoption').addEventListener('input', calculateRevenue);
    
    // Auto-calculate evaluation score
    function calculateScore() {
        const scores = [
            document.querySelector('select[name="evalDouleur"]').value,
            document.querySelector('select[name="evalFacilite"]').value,
            document.querySelector('select[name="evalMarche"]').value,
            document.querySelector('select[name="evalPaiement"]').value,
            document.querySelector('select[name="evalMotivation"]').value
        ];
        
        let total = 0;
        let completed = 0;
        
        scores.forEach(score => {
            if (score && !isNaN(score)) {
                total += parseInt(score);
                completed++;
            }
        });
        
        document.getElementById('scoreTotal').textContent = total;
        
        // Show interpretation
        const interpretation = document.getElementById('interpretation');
        interpretation.className = 'interpretation';
        
        if (completed === 5) {
            if (total >= 20) {
                interpretation.className += ' excellent';
                interpretation.innerHTML = '<strong>20-25 :</strong> Idée très prometteuse, à creuser immédiatement !';
            } else if (total >= 15) {
                interpretation.className += ' good';
                interpretation.innerHTML = '<strong>15-19 :</strong> Bonne base, nécessite quelques ajustements';
            } else if (total >= 10) {
                interpretation.className += ' average';
                interpretation.innerHTML = '<strong>10-14 :</strong> Potentiel moyen, repenser certains aspects';
            } else {
                interpretation.className += ' poor';
                interpretation.innerHTML = '<strong>5-9 :</strong> Retour à la case départ recommandé';
            }
        } else {
            interpretation.textContent = 'Complétez toutes les évaluations pour voir votre score final.';
        }
    }
    
    // Add event listeners for score calculation
    document.querySelectorAll('.eval-score').forEach(select => {
        select.addEventListener('change', calculateScore);
    });
    
    // Save progress functionality
    function saveProgress() {
        const formData = new FormData(document.getElementById('worksheetForm'));
        const data = {};
        
        // Convert FormData to object
        for (let [key, value] of formData.entries()) {
            if (data[key]) {
                // Handle multiple values (checkboxes)
                if (Array.isArray(data[key])) {
                    data[key].push(value);
                } else {
                    data[key] = [data[key], value];
                }
            } else {
                data[key] = value;
            }
        }
        
        // Save to localStorage
        localStorage.setItem('problemSolusWorksheet', JSON.stringify(data));
        
        // Show confirmation
        const btn = document.getElementById('saveProgress');
        const originalText = btn.textContent;
        btn.textContent = '✅ Sauvegardé !';
        btn.style.background = '#28a745';
        
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '';
        }, 2000);
    }
    
    // Load progress functionality
    function loadProgress() {
        const savedData = localStorage.getItem('problemSolusWorksheet');
        if (!savedData) {
            alert('Aucune sauvegarde trouvée.');
            return;
        }
        
        try {
            const data = JSON.parse(savedData);
            const form = document.getElementById('worksheetForm');
            
            // Clear form first
            form.reset();
            
            // Fill form with saved data
            Object.entries(data).forEach(([key, value]) => {
                const elements = form.elements[key];
                if (elements) {
                    if (elements.type === 'radio' || elements.type === 'checkbox') {
                        // Handle radio buttons and checkboxes
                        const elementsArray = Array.isArray(elements) ? elements : [elements];
                        elementsArray.forEach(element => {
                            if (Array.isArray(value)) {
                                element.checked = value.includes(element.value);
                            } else {
                                element.checked = element.value === value;
                            }
                        });
                    } else {
                        // Handle text inputs, textareas, selects
                        elements.value = Array.isArray(value) ? value[0] : value;
                    }
                }
            });
            
            // Recalculate derived values
            calculateRevenue();
            calculateScore();
            
            // Show confirmation
            const btn = document.getElementById('loadProgress');
            const originalText = btn.textContent;
            btn.textContent = '✅ Chargé !';
            btn.style.background = '#28a745';
            
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.background = '';
            }, 2000);
            
        } catch (error) {
            alert('Erreur lors du chargement des données.');
            console.error('Load error:', error);
        }
    }
    
    // Export to PDF functionality
    function exportToPDF() {
        // Create a new window with the form content
        const printWindow = window.open('', '_blank');
        const formData = new FormData(document.getElementById('worksheetForm'));
        
        // Build HTML content for PDF
        let content = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>ProblemSolus - Worksheet Export</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; margin: 20px; }
                    h1, h2, h3 { color: #333; }
                    h1 { text-align: center; border-bottom: 2px solid #667eea; padding-bottom: 10px; }
                    .section { margin-bottom: 30px; padding: 20px; border: 1px solid #ddd; }
                    .field { margin-bottom: 15px; }
                    .field label { font-weight: bold; display: block; margin-bottom: 5px; }
                    .field .value { background: #f9f9f9; padding: 10px; border-left: 3px solid #667eea; }
                    .score-section { background: #f0f8ff; padding: 15px; border-radius: 5px; }
                    @media print { body { margin: 0; } }
                </style>
            </head>
            <body>
                <h1>🎯 WORKSHEET : PROBLEM-SOLUTION FIT</h1>
                <h2>Trouvez votre opportunité entrepreneuriale avec l'IA</h2>
        `;
        
        // Add team information
        content += '<div class="section"><h3>👥 INFORMATIONS ÉQUIPE</h3>';
        const participant1 = formData.get('participant1') || 'Non renseigné';
        const participant2 = formData.get('participant2') || 'Non renseigné';
        content += `<div class="field"><label>Participant 1:</label><div class="value">${participant1}</div></div>`;
        content += `<div class="field"><label>Participant 2:</label><div class="value">${participant2}</div></div>`;
        
        // Add selected sectors
        const secteurs = formData.getAll('secteurs');
        const secteurAutre = formData.get('secteurAutre');
        let secteursText = secteurs.join(', ');
        if (secteurAutre && secteurs.includes('autre')) {
            secteursText = secteursText.replace('autre', `autre: ${secteurAutre}`);
        }
        content += `<div class="field"><label>Secteurs:</label><div class="value">${secteursText || 'Non renseigné'}</div></div></div>`;
        
        // Add problem identification
        content += '<div class="section"><h3>🔍 IDENTIFICATION DU PROBLÈME</h3>';
        content += `<div class="field"><label>Secteur choisi:</label><div class="value">${formData.get('secteurChoisi') || 'Non renseigné'}</div></div>`;
        content += `<div class="field"><label>Problème observé:</label><div class="value">${formData.get('problemeObserve') || 'Non renseigné'}</div></div>`;
        content += `<div class="field"><label>Validation:</label><div class="value">${formData.get('validationProbleme') || 'Non renseigné'}</div></div></div>`;
        
        // Add AI solution
        content += '<div class="section"><h3>💡 SOLUTION IA</h3>';
        const techIA = formData.getAll('techIA');
        content += `<div class="field"><label>Technologies IA:</label><div class="value">${techIA.join(', ') || 'Non renseigné'}</div></div>`;
        content += `<div class="field"><label>Solution IA:</label><div class="value">${formData.get('solutionIA') || 'Non renseigné'}</div></div>`;
        content += `<div class="field"><label>Différenciation:</label><div class="value">${formData.get('differenciation') || 'Non renseigné'}</div></div></div>`;
        
        // Add target audience
        content += '<div class="section"><h3>👤 PUBLIC CIBLE & MONÉTISATION</h3>';
        content += `<div class="field"><label>Persona - Qui:</label><div class="value">${formData.get('personaQui') || 'Non renseigné'}</div></div>`;
        content += `<div class="field"><label>Taille entreprise:</label><div class="value">${formData.get('personaTaille') || 'Non renseigné'}</div></div>`;
        content += `<div class="field"><label>Budget:</label><div class="value">${formData.get('personaBudget') || 'Non renseigné'}</div></div>`;
        content += `<div class="field"><label>Décideur:</label><div class="value">${formData.get('personaDecideur') || 'Non renseigné'}</div></div>`;
        content += `<div class="field"><label>Modèle pricing:</label><div class="value">${formData.get('modelePricing') || 'Non renseigné'}</div></div></div>`;
        
        // Add validation steps
        content += '<div class="section"><h3>✅ VALIDATION & PROCHAINES ÉTAPES</h3>';
        const actions = formData.getAll('actions');
        content += `<div class="field"><label>Actions prévues:</label><div class="value">${actions.join(', ') || 'Non renseigné'}</div></div>`;
        content += `<div class="field"><label>Première étape:</label><div class="value">${formData.get('premiereEtape') || 'Non renseigné'}</div></div>`;
        content += `<div class="field"><label>Plus gros risque:</label><div class="value">${formData.get('risque') || 'Non renseigné'}</div></div></div>`;
        
        // Add pitch
        content += '<div class="section"><h3>🎤 ELEVATOR PITCH</h3>';
        content += `<div class="field"><label>Pitch (30 secondes):</label><div class="value">${formData.get('pitch') || 'Non renseigné'}</div></div></div>`;
        
        // Add evaluation scores
        content += '<div class="section score-section"><h3>📊 AUTO-ÉVALUATION</h3>';
        const evalDouleur = formData.get('evalDouleur');
        const evalFacilite = formData.get('evalFacilite');
        const evalMarche = formData.get('evalMarche');
        const evalPaiement = formData.get('evalPaiement');
        const evalMotivation = formData.get('evalMotivation');
        
        const scores = [evalDouleur, evalFacilite, evalMarche, evalPaiement, evalMotivation];
        const total = scores.reduce((sum, score) => sum + (parseInt(score) || 0), 0);
        
        content += `<div class="field"><label>Douleur du problème:</label><div class="value">${evalDouleur}/5 - ${formData.get('justifDouleur') || ''}</div></div>`;
        content += `<div class="field"><label>Facilité solution IA:</label><div class="value">${evalFacilite}/5 - ${formData.get('justifFacilite') || ''}</div></div>`;
        content += `<div class="field"><label>Taille du marché:</label><div class="value">${evalMarche}/5 - ${formData.get('justifMarche') || ''}</div></div>`;
        content += `<div class="field"><label>Capacité de paiement:</label><div class="value">${evalPaiement}/5 - ${formData.get('justifPaiement') || ''}</div></div>`;
        content += `<div class="field"><label>Votre motivation:</label><div class="value">${evalMotivation}/5 - ${formData.get('justifMotivation') || ''}</div></div>`;
        content += `<div class="field"><label><strong>SCORE TOTAL:</strong></label><div class="value"><strong>${total}/25</strong></div></div></div>`;
        
        // Add notes
        content += '<div class="section"><h3>📝 NOTES LIBRES</h3>';
        content += `<div class="field"><div class="value">${formData.get('notes') || 'Aucune note'}</div></div></div>`;
        
        content += `
                <div style="text-align: center; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;">
                    <p><em>© 2025 - ProblemSolus - Généré le ${new Date().toLocaleDateString('fr-FR')}</em></p>
                </div>
            </body>
            </html>
        `;
        
        printWindow.document.write(content);
        printWindow.document.close();
        
        // Wait for content to load, then trigger print
        setTimeout(() => {
            printWindow.print();
        }, 500);
    }
    
    // Event listeners for buttons
    document.getElementById('saveProgress').addEventListener('click', saveProgress);
    document.getElementById('loadProgress').addEventListener('click', loadProgress);
    document.getElementById('exportPdf').addEventListener('click', exportToPDF);
    
    // Auto-save functionality (save every 30 seconds)
    setInterval(() => {
        const form = document.getElementById('worksheetForm');
        const formData = new FormData(form);
        let hasContent = false;
        
        for (let [key, value] of formData.entries()) {
            if (value.trim()) {
                hasContent = true;
                break;
            }
        }
        
        if (hasContent) {
            saveProgress();
        }
    }, 30000);
    
    // Handle checkbox with text input (for "autre" options)
    document.querySelectorAll('input[type="checkbox"][value="autre"]').forEach(checkbox => {
        const textInput = checkbox.parentElement.querySelector('input[type="text"]');
        if (textInput) {
            checkbox.addEventListener('change', function() {
                if (this.checked) {
                    textInput.focus();
                    textInput.required = true;
                } else {
                    textInput.required = false;
                    textInput.value = '';
                }
            });
            
            textInput.addEventListener('input', function() {
                if (this.value.trim()) {
                    checkbox.checked = true;
                } else {
                    checkbox.checked = false;
                }
            });
        }
    });
    
    // Handle radio with text input
    document.querySelectorAll('input[type="radio"][value="autre"]').forEach(radio => {
        const textInput = radio.parentElement.querySelector('input[type="text"]');
        if (textInput) {
            radio.addEventListener('change', function() {
                if (this.checked) {
                    textInput.focus();
                    textInput.required = true;
                }
            });
            
            textInput.addEventListener('input', function() {
                if (this.value.trim()) {
                    radio.checked = true;
                }
            });
        }
    });
    
    // Initialize calculations on load
    calculateRevenue();
    calculateScore();
    
    // Load saved data if available
    if (localStorage.getItem('problemSolusWorksheet')) {
        const shouldLoad = confirm('Des données sauvegardées ont été trouvées. Voulez-vous les charger ?');
        if (shouldLoad) {
            loadProgress();
        }
    }
    
    console.log('ProblemSolus initialized successfully!');
});