// Mode switching functionality
const modeRadios = document.querySelectorAll("input[name='mode']");
const singleSection = document.getElementById("singleSection");
const bulkSection = document.getElementById("bulkSection");
const resultsDiv = document.getElementById("results");

modeRadios.forEach(radio => {
    radio.addEventListener("change", () => {
        if (radio.value === "single") {
            singleSection.style.display = "block";
            bulkSection.style.display = "none";
        } else {
            singleSection.style.display = "none";
            bulkSection.style.display = "block";
        }
        // Clear previous results when switching modes
        resultsDiv.innerHTML = "";
    });
});

// Utility function to show loading state
function showLoading(message = "Processing...") {
    resultsDiv.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <p>${message}</p>
        </div>
    `;
}

// Utility function to show error
function showError(message) {
    resultsDiv.innerHTML = `<div class="error">${message}</div>`;
}

// Utility function to show success message
function showSuccess(message) {
    resultsDiv.innerHTML = `<div class="success">${message}</div>`;
}

// Single resume matching
async function checkMatch() {
    const jobTitle = document.getElementById("jobTitle").value.trim();
    const jobSkills = document.getElementById("jobSkills").value.trim();
    const jobDesc = document.getElementById("jobDesc").value.trim();
    const resumeFile = document.getElementById("resumeFile").files[0];

    // Validation
    if (!jobTitle || !jobSkills || !jobDesc) {
        showError("Please fill in all job details.");
        return;
    }

    if (!resumeFile) {
        showError("Please select a resume file.");
        return;
    }

    if (!resumeFile.name.toLowerCase().endsWith('.pdf')) {
        showError("Please select a valid PDF file.");
        return;
    }

    showLoading("Analyzing resume...");

    try {
        const formData = new FormData();
        formData.append("job_title", jobTitle);
        formData.append("job_skills", jobSkills);
        formData.append("job_description", jobDesc);
        formData.append("resume", resumeFile);

        const response = await fetch("/match_single", {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Display results
        resultsDiv.innerHTML = `
            <div class="result-card">
                <div class="result-score">${data.score}%</div>
                <div class="result-name">Resume Analysis Results</div>
                <div>
                    <strong>Matched Skills:</strong><br>
                    ${data.matched.length > 0 ?
                        data.matched.map(skill => `<span class="skill-tag skill-matched">${skill}</span>`).join('') :
                        '<em>No skills matched</em>'}
                </div>
                <br>
                <div>
                    <strong>Missing Skills:</strong><br>
                    ${data.missing.length > 0 ?
                        data.missing.map(skill => `<span class="skill-tag skill-missing">${skill}</span>`).join('') :
                        '<em>No missing skills identified</em>'}
                </div>
            </div>
        `;

    } catch (error) {
        console.error('Error:', error);
        showError("An error occurred while analyzing the resume. Please try again.");
    }
}

// Bulk resume ranking
async function rankCandidates() {
    const jobTitle = document.getElementById("jobTitle").value.trim();
    const jobSkills = document.getElementById("jobSkills").value.trim();
    const jobDesc = document.getElementById("jobDesc").value.trim();
    const bulkFiles = document.getElementById("bulkFiles").files;

    // Validation
    if (!jobTitle || !jobSkills || !jobDesc) {
        showError("Please fill in all job details.");
        return;
    }

    if (bulkFiles.length === 0) {
        showError("Please select at least one resume file.");
        return;
    }

    // Check if all files are PDFs
    for (let file of bulkFiles) {
        if (!file.name.toLowerCase().endsWith('.pdf')) {
            showError("All files must be PDF format.");
            return;
        }
    }

    showLoading(`Ranking ${bulkFiles.length} candidates...`);

    try {
        const formData = new FormData();
        formData.append("job_title", jobTitle);
        formData.append("job_skills", jobSkills);
        formData.append("job_description", jobDesc);

        for (let file of bulkFiles) {
            formData.append("resumes", file);
        }

        const response = await fetch("/match_bulk", {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Display results
        let resultsHTML = '<h3 style="margin-bottom: 20px; color: #1f2937;">Candidate Rankings</h3>';

        data.forEach((candidate, index) => {
            const rank = index + 1;
            const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

            resultsHTML += `
                <div class="result-card">
                    <div class="result-score">${medal} ${candidate.score}%</div>
                    <div class="result-name">${candidate.name}</div>
                    <div style="color: #6b7280; font-size: 0.9rem;">
                        Rank: ${rank} of ${data.length}
                    </div>
                </div>
            `;
        });

        resultsDiv.innerHTML = resultsHTML;

    } catch (error) {
        console.error('Error:', error);
        showError("An error occurred while ranking candidates. Please try again.");
    }
}

// Add some interactive enhancements
document.addEventListener('DOMContentLoaded', function() {
    // Add smooth scrolling for better UX
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // Add form validation feedback
    const inputs = document.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value.trim() === '' && this.hasAttribute('required')) {
                this.style.borderColor = '#ef4444';
            } else {
                this.style.borderColor = '#e5e7eb';
            }
        });
    });
});