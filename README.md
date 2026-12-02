# ResumeForge – AI Resume Builder & Optimizer
Flask + MySQL + HTML/CSS/JavaScript, with a keyword-coverage + TF-IDF optimizer and ReportLab PDF export.

## Run
1. `python -m venv venv && source venv/bin/activate` (Windows: `venv\Scripts\activate`)
2. `pip install -r requirements.txt`
3. Create the database: `mysql -u root -p < schema.sql`
4. Set environment variables if needed: `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SECRET_KEY`
5. `python app.py` and open http://127.0.0.1:5000

## Structure
- `app.py` – routes: auth, resume CRUD, analysis, history, PDF
- `analyzer.py` – skill dictionary, coverage score, TF-IDF cosine similarity (score = 70% coverage + 30% similarity)
- `schema.sql` – users, resumes, analyses tables
- `static/` – single-page frontend

Extend skills by editing `SKILLS` in `analyzer.py`.
