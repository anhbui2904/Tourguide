import json
import re
from pathlib import Path

from docx import Document


SRC_DOCX = Path(r"C:\Users\HP\Desktop\New folder (6)\NH_390_cau full dap an_x.docx")
OUT_DIR = Path(r"C:\Users\HP\Desktop\New folder (6)\google_forms_quiz_pack_x")


def parse_questions(path: Path):
    doc = Document(path)
    q_re = re.compile(r"^Câu\s*(\d{1,3})\s*[:\.]\s*(.*)$", re.I)
    o_re = re.compile(r"^([a-dA-D])\s*[\.\)]\s*(.*)$")

    questions = []
    cur = None
    cur_opt = None

    for para in doc.paragraphs:
        text = (para.text or "").strip()
        if not text:
            continue

        mq = q_re.match(text)
        if mq:
            if cur:
                questions.append(cur)
            cur = {
                "number": int(mq.group(1)),
                "question": mq.group(2).strip(),
                "options": {"a": "", "b": "", "c": "", "d": ""},
                "correct": "",
            }
            cur_opt = None
            continue

        mo = o_re.match(text)
        if mo and cur:
            key = mo.group(1).lower()
            cur["options"][key] = mo.group(2).strip()
            cur_opt = key

            # Correct answer from bold option line
            has_text_runs = [r for r in para.runs if r.text.strip()]
            if has_text_runs and any(r.bold for r in has_text_runs):
                cur["correct"] = key
            continue

        if cur:
            if cur_opt:
                cur["options"][cur_opt] = (cur["options"][cur_opt] + " " + text).strip()
            else:
                cur["question"] = (cur["question"] + " " + text).strip()

    if cur:
        questions.append(cur)

    # Keep complete records only
    questions = [
        q
        for q in questions
        if q["question"] and all(q["options"][k] for k in ("a", "b", "c", "d"))
    ]
    questions.sort(key=lambda x: x["number"])
    return questions


def build_apps_script(questions):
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
  const all = QUIZ_BANK.questions;
  const picked = all.slice(0, Math.min(count, all.length));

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

  Logger.log('Form created: ' + form.getEditUrl());
  Logger.log('Public URL: ' + form.getPublishedUrl());
  return {{
    id: form.getId(),
    title: form.getTitle(),
    editUrl: form.getEditUrl(),
    publishedUrl: form.getPublishedUrl(),
    questionCount: picked.length
  }};
}}
"""


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    questions = parse_questions(SRC_DOCX)

    (OUT_DIR / "quiz_bank.json").write_text(
        json.dumps(
            {"source": str(SRC_DOCX), "total_questions": len(questions), "questions": questions},
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    (OUT_DIR / "Code_choice_50_100_all.gs").write_text(
        build_apps_script(questions),
        encoding="utf-8",
    )
    (OUT_DIR / "README.txt").write_text(
        "1) Mở https://script.new\n"
        "2) Dán nội dung Code_choice_50_100_all.gs vào Code.gs\n"
        "3) Chạy 1 trong 3 hàm:\n"
        "   - createQuiz50()\n"
        "   - createQuiz100()\n"
        "   - createQuizAll()\n",
        encoding="utf-8",
    )

    print("TOTAL_QUESTIONS", len(questions))
    print("OUT_DIR", OUT_DIR)


if __name__ == "__main__":
    main()
