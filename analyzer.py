import re
import math
from collections import Counter

SKILLS = """java python javascript typescript html css react node.js express flask django spring boot spring
mysql postgresql mongodb sql git github docker kubernetes aws azure linux rest api graphql junit maven
c++ c# php angular vue bootstrap tailwind figma machine learning nlp pandas numpy scikit-learn tensorflow
data structures algorithms oop agile scrum ci/cd jenkins hibernate jpa microservices firebase redis
communication teamwork problem solving""".replace("\n", " ")
# multi-word skills must be listed explicitly
MULTI = ["spring boot", "machine learning", "data structures", "problem solving", "rest api", "node.js", "scikit-learn", "ci/cd"]
SKILL_LIST = sorted(set(MULTI + [s for s in SKILLS.split() if s not in
    {"spring", "boot", "machine", "learning", "data", "structures", "problem", "solving", "rest", "api"}] + ["spring"]), key=len, reverse=True)


def resume_text(d):
    keys = ["objective", "education", "skills", "projects", "experience", "certifications", "publications", "teaching", "awards"]
    return "\n".join(str(d.get(k, "")) for k in keys)


def find_skills(text):
    t = text.lower()
    found = {s for s in SKILL_LIST if re.search(r"(?<![a-z0-9+#])" + re.escape(s) + r"(?![a-z0-9+#])", t)}
    if "spring boot" in found:
        found.discard("spring")
    return found


STOP_WORDS = set("a an and are as at be by for from in is it of on or the to with you your we our will this that".split())


def _tokens(text):
    return [w for w in re.findall(r"[a-z0-9+#.]+", text.lower()) if w not in STOP_WORDS and len(w) > 1]


def similarity(a, b):
    """TF-IDF cosine similarity between two texts, returned as a 0-100 value."""
    docs = [Counter(_tokens(a)), Counter(_tokens(b))]
    if not docs[0] or not docs[1]:
        return 0.0
    df = Counter()
    for d in docs:
        df.update(d.keys())
    idf = {t: math.log((1 + 2) / (1 + df[t])) + 1 for t in df}
    vecs = [{t: c * idf[t] for t, c in d.items()} for d in docs]
    dot = sum(v * vecs[1].get(t, 0.0) for t, v in vecs[0].items())
    norm_a = math.sqrt(sum(v * v for v in vecs[0].values()))
    norm_b = math.sqrt(sum(v * v for v in vecs[1].values()))
    return dot / (norm_a * norm_b) * 100 if norm_a and norm_b else 0.0


def analyze(d, jd):
    text = resume_text(d)
    rs, js = find_skills(text), find_skills(jd)
    matched, missing = sorted(rs & js), sorted(js - rs)
    coverage = len(matched) / len(js) * 100 if js else 0
    sim = similarity(text, jd)
    score = round(0.7 * coverage + 0.3 * sim) if js else round(sim)
    tips = []
    if missing:
        tips.append("The job asks for " + ", ".join(missing) + ". Add them only if you genuinely have this experience, "
                    "ideally inside a project or role that shows how you used them.")
    if len((d.get("objective") or "").split()) < 15:
        tips.append("Expand your career objective to 2 sentences naming the role you are targeting.")
    if not (d.get("projects") or "").strip():
        tips.append("Add at least one project; freshers are judged mainly on projects.")
    if not re.search(r"\d", (d.get("projects", "") + d.get("experience", ""))):
        tips.append("Add measurable details (users, speed-ups, features shipped) to projects or experience.")
    if not js:
        tips.append("No known skills were found in the job description. Paste the full requirements section.")
    return {"score": min(score, 100), "coverage": round(coverage), "similarity": round(sim),
            "matched": matched, "missing": missing, "suggestions": tips}
