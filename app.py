from flask import Flask, request, jsonify, render_template
import numpy as np

from utils import extract_text_from_pdf, preprocess
from model import HybridMatcher


app = Flask(__name__)

matcher = HybridMatcher()


# =========================
# HOME PAGE
# =========================

@app.route("/")
def home():
    return render_template("index.html")


# =========================
# SINGLE RESUME MATCH
# =========================

@app.route("/match_single", methods=["POST"])
def match_single():

    job_title = request.form.get("job_title")
    job_skills = request.form.get("job_skills")
    job_desc = request.form.get("job_description")

    resume_file = request.files.get("resume")


    job_text = preprocess(
        job_title + " " + job_skills + " " + job_desc
    )

    job_skill_set = set(
        [s.strip().lower() for s in job_skills.split(",")]
    )


    resume_text = extract_text_from_pdf(resume_file)

    clean_resume = preprocess(resume_text)


    scores = matcher.compute_hybrid(
        job_text,
        [clean_resume]
    )

    score = float(scores[0] * 100)


    resume_words = set(clean_resume.split())

    matched_skills = list(
        job_skill_set.intersection(resume_words)
    )

    missing_skills = list(
        job_skill_set - set(matched_skills)
    )


    return jsonify({

        "score": round(score,2),
        "matched": matched_skills,
        "missing": missing_skills

    })


# =========================
# BULK RESUME MATCH
# =========================

@app.route("/match_bulk", methods=["POST"])
def match_bulk():

    job_title = request.form.get("job_title")
    job_skills = request.form.get("job_skills")
    job_desc = request.form.get("job_description")

    files = request.files.getlist("resumes")


    job_text = preprocess(
        job_title + " " + job_skills + " " + job_desc
    )


    texts = []
    names = []

    for file in files:

        txt = extract_text_from_pdf(file)

        texts.append(preprocess(txt))

        names.append(file.filename)


    scores = matcher.compute_hybrid(
        job_text,
        texts
    )


    results = []

    for name,score in zip(names,scores):

        results.append({

            "name": name,
            "score": round(float(score*100),2)

        })


    results = sorted(
        results,
        key=lambda x: x["score"],
        reverse=True
    )


    return jsonify(results)


# =========================
# RUN SERVER
# =========================

if __name__ == "__main__":
    app.run(debug=True)