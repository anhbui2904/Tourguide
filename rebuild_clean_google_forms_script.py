import json
import re
from pathlib import Path

import fitz
from docx import Document


DOCX_PATH = Path(r"C:\Users\HP\Desktop\New folder (6)\NH_390_cau full dap an_x.docx")
PDF_PATH = Path(r"C:\Users\HP\Desktop\New folder (6)\NH_390_cau full dap an.pdf")
OUT_DIR = Path(r"C:\Users\HP\Desktop\New folder (6)\google_forms_quiz_pack_x")


def clean_text(s: str) -> str:
    s = s.replace("\n", " ")
    s = re.sub(r"\s+", " ", s).strip()

    bad_lines = [
        "Website: ydc.vn; Hotline: 0946.891.792",
        "NGÂN HÀNG CÂU HỎI THI CHỨNG CHỈ NGHIỆP VỤ CHUYÊN MÔN ĐẤU THẦU",
        "Đào tạo, tư vấn đấu thầu -YDC",
    ]
    for x in bad_lines:
        s = s.replace(x, "").strip()

    repls = {
        "Đố i": "Đối",
        "đố i": "đối",
        "th ầu": "thầu",
        "tr ực": "trực",
        "thư ờng": "thường",
        "Đấ u": "Đấu",
        "đấ u": "đấu",
        "bu ộc": "buộc",
        "c ủa": "của",
        "đ ộng": "động",
        "đ ể": "để",
        "lự a": "lựa",
        "th ực": "thực",
        "hợ p": "hợp",
        "bằ ng": "bằng",
        "giả i": "giải",
        "d ự": "dự",
        "thầ u": "thầu",
        "đị nh": "định",
        "quả n": "quản",
        "nư ớc": "nước",
        "s ử": "sử",
        "trư ờng": "trường",
        "đư ợc": "được",
        "hồ  sơ": "hồ sơ",
        "quyế t": "quyết",
        "đ ịnh": "định",
        "thờ i": "thời",
        "vớ i": "với",
        "đơ n": "đơn",
        "hiệ u": "hiệu",
        "k ế": "kế",
        "v ề": "về",
        "Đầ u": "Đầu",
        "đầ u": "đầu",
    }
    for a, b in repls.items():
        s = s.replace(a, b)

    # remove duplicated leading number patterns like "! 69." or "69."
    s = re.sub(r"^\!\s*\d+\.\s*", "", s).strip()
    s = re.sub(r"^\d+\.\s*", "", s).strip()

    s = re.sub(r"\s+([,.;:?])", r"\1", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def extract_answers_from_pdf(pdf_path: Path):
    q_re = re.compile(r"^\s*Câu\s*(\d{1,3})\s*[:\.]", re.I)
    o_re = re.compile(r"^\s*([a-dA-D])\s*[\.\)]\s*")
    headers = [
        "NGÂN HÀNG CÂU HỎI THI CHỨNG CHỈ NGHIỆP VỤ CHUYÊN MÔN ĐẤU THẦU",
        "Đào tạo, tư vấn đấu thầu -YDC",
        "Website: ydc.vn; Hotline:",
    ]

    answers = {}
    cur_q = None
    cur_opt = None

    for page in fitz.open(pdf_path):
        for b in page.get_text("dict").get("blocks", []):
            if b.get("type") != 0:
                continue
            for line in b.get("lines", []):
                spans = line.get("spans", [])
                if not spans:
                    continue
                t = re.sub(r"\s+", " ", "".join(sp.get("text", "") for sp in spans)).strip()
                if not t:
                    continue
                if any(h in t for h in headers):
                    cur_opt = None
                    continue
                mq = q_re.match(t)
                if mq:
                    cur_q = int(mq.group(1))
                    cur_opt = None
                    continue
                mo = o_re.match(t)
                if mo and cur_q is not None:
                    cur_opt = mo.group(1).lower()

                if cur_q is not None and cur_opt is not None:
                    total = 0
                    bold = 0
                    for sp in spans:
                        st = sp.get("text", "")
                        if not st.strip():
                            continue
                        total += len(st)
                        if ("bold" in sp.get("font", "").lower()) or (sp.get("flags", 0) & 16):
                            bold += len(st)
                    if total > 0 and bold / total >= 0.6:
                        answers[cur_q] = cur_opt
    return answers


def split_embedded_questions(lines):
    out = []
    pat = re.compile(r"(Câu\s*\d{1,3}\s*[:\.])", re.I)
    for line in lines:
        if not line:
            continue
        parts = pat.split(line)
        if len(parts) == 1:
            out.append(line)
            continue
        i = 0
        while i < len(parts):
            if pat.match(parts[i] if parts[i] else ""):
                head = parts[i]
                body = parts[i + 1] if i + 1 < len(parts) else ""
                out.append((head + body).strip())
                i += 2
            else:
                if parts[i].strip():
                    out.append(parts[i].strip())
                i += 1
    return out


def parse_docx_questions(docx_path: Path):
    doc = Document(docx_path)
    raw = [clean_text(p.text or "") for p in doc.paragraphs]
    raw = [x for x in raw if x]
    lines = split_embedded_questions(raw)

    q_re = re.compile(r"^Câu\s*(\d{1,3})\s*[:\.]\s*(.*)$", re.I)

    questions = []
    cur = None
    bucket = []

    def flush():
        nonlocal cur, bucket
        if not cur:
            return
        # compress bucket into exactly 4 options using simple segmentation
        opts = ["", "", "", ""]
        if len(bucket) >= 4:
            opts = bucket[:4]
            if len(bucket) > 4:
                opts[3] = " ".join([opts[3]] + bucket[4:]).strip()
        else:
            for i, t in enumerate(bucket):
                opts[i] = t
        cur["options"] = {"a": opts[0], "b": opts[1], "c": opts[2], "d": opts[3]}
        questions.append(cur)
        cur = None
        bucket = []

    for line in lines:
        if "Website: ydc.vn; Hotline:" in line:
            continue
        mq = q_re.match(line)
        if mq:
            flush()
            qn = int(mq.group(1))
            qtext = clean_text(mq.group(2))
            # remove duplicated question number in body
            qtext = re.sub(r"^\!\s*%d\.\s*" % qn, "", qtext).strip()
            qtext = re.sub(r"^%d\.\s*" % qn, "", qtext).strip()
            cur = {"number": qn, "question": qtext, "options": {}, "correct": ""}
            continue
        if cur:
            bucket.append(clean_text(line))

    flush()

    # keep complete only
    questions = [
        q
        for q in questions
        if q["question"] and all(q["options"].get(k) for k in ("a", "b", "c", "d"))
    ]
    questions.sort(key=lambda x: x["number"])
    return questions


def build_script(questions):
    payload = json.dumps({"questions": questions}, ensure_ascii=False)
    return f"""const QUIZ_BANK = {payload};

function createQuiz50() {{
  return createQuizByCount_(50, 'NH 390 - Quiz 50 câu');
}}

function createQuiz100() {{
  return createQuizByCount_(100, 'NH 390 - Quiz 100 câu');
}}

function createQuizAll() {{
  return createQuizByCount_(QUIZ_BANK.questions.length, 'NH 390 - Quiz Toàn bộ');
}}

function createQuizByCount_(count, title) {{
  const picked = QUIZ_BANK.questions.slice(0, Math.min(count, QUIZ_BANK.questions.length));

  const form = FormApp.create(title + ' (' + picked.length + ' câu)');
  form.setDescription('Tạo tự động từ NH_390_cau full dap an_x.docx');
  form.setIsQuiz(true);
  form.setShuffleQuestions(false);
  form.setProgressBar(true);

  picked.forEach((q) => {{
    const item = form.addMultipleChoiceItem();
    item.setTitle('Câu ' + q.number + ': ' + q.question);
    item.setRequired(true);
    const keys = ['a', 'b', 'c', 'd'];
    const choices = keys.map((k) => item.createChoice(q.options[k], q.correct === k));
    item.setChoices(choices);
  }});

  Logger.log('EDIT_URL: ' + form.getEditUrl());
  Logger.log('PUBLIC_URL: ' + form.getPublishedUrl());
  Logger.log('NOTE: vào Settings > Quizzes > Release grade = Immediately after each submission');
  return form.getEditUrl();
}}
"""


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    answers = extract_answers_from_pdf(PDF_PATH)
    questions = parse_docx_questions(DOCX_PATH)

    for q in questions:
        q["correct"] = answers.get(q["number"], "")

    questions = [q for q in questions if q["correct"] in ("a", "b", "c", "d")]

    (OUT_DIR / "quiz_bank_clean.json").write_text(
        json.dumps({"total_questions": len(questions), "questions": questions}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    (OUT_DIR / "Code_choice_50_100_all_CLEAN.gs").write_text(build_script(questions), encoding="utf-8")
    (OUT_DIR / "README_CLEAN.txt").write_text(
        "Dán Code_choice_50_100_all_CLEAN.gs vào script.new, chạy createQuiz50/createQuiz100/createQuizAll.\n"
        "Sau khi tạo form, vào Settings > Quizzes > Release grade: Immediately after each submission.\n"
        "Bật: Missed questions, Correct answers, Point values.\n",
        encoding="utf-8",
    )

    print("TOTAL_QUESTIONS", len(questions))
    print("OUT_DIR", OUT_DIR)


if __name__ == "__main__":
    main()
