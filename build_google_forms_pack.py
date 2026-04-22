import json
import re
from pathlib import Path

from docx import Document


SRC_DOCX = Path(r"C:\Users\HP\Desktop\New folder (6)\NH_390_cau full dap an.docx")
OUT_DIR = Path(r"C:\Users\HP\Desktop\New folder (6)\google_forms_quiz_pack")
CHUNK_SIZE = 40


def parse_questions(docx_path: Path):
    doc = Document(docx_path)
    q_re = re.compile(r"^Câu\s*(\d{1,3})\s*[:\.]\s*(.*)$", re.I)
    o_re = re.compile(r"^([a-dA-D])\s*[\.\)]\s*(.*)$")

    questions = []
    cur = None
    cur_opt = None

    for p in doc.paragraphs:
        text = (p.text or "").strip()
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

            has_text_runs = [r for r in p.runs if r.text.strip()]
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

    # fallback for explicit markers like (A)
    for q in questions:
        if q["correct"]:
            continue
        for key, value in q["options"].items():
            if re.search(r"\(([ABCD])\)", value):
                q["correct"] = key
                q["options"][key] = re.sub(r"\([ABCD]\)", "", value).strip()
                break

    # keep complete questions only
    questions = [
        q
        for q in questions
        if q["question"] and all(q["options"][k] for k in ("a", "b", "c", "d"))
    ]
    questions.sort(key=lambda x: x["number"])
    return questions


def build_forms(questions):
    forms = []
    for i in range(0, len(questions), CHUNK_SIZE):
        part = questions[i : i + CHUNK_SIZE]
        forms.append(
            {
                "title": f"NH 390 - Quiz {i // CHUNK_SIZE + 1:02d} ({part[0]['number']}-{part[-1]['number']})",
                "description": "Tạo từ file NH_390_cau full dap an.docx",
                "questions": part,
            }
        )
    return forms


def build_apps_script(forms):
    payload = json.dumps({"forms": forms}, ensure_ascii=False)
    return f"""/**
 * Google Apps Script: Tạo nhiều Google Form Quiz từ dữ liệu JSON.
 * Cách dùng:
 * 1) Mở script.new
 * 2) Tạo project mới
 * 3) Dán toàn bộ file này vào Code.gs
 * 4) Run createAllQuizForms()
 */

const QUIZ_DATA = {payload};

function createAllQuizForms() {{
  const forms = QUIZ_DATA.forms;
  const created = [];

  forms.forEach((formDef, idx) => {{
    const form = FormApp.create(formDef.title);
    form.setDescription((formDef.description || '') + '\\n\\nForm ' + (idx + 1) + '/' + forms.length);
    form.setIsQuiz(true);
    form.setShuffleQuestions(false);
    form.setLimitOneResponsePerUser(false);
    form.setProgressBar(true);

    formDef.questions.forEach((q) => {{
      const item = form.addMultipleChoiceItem();
      item.setTitle('Câu ' + q.number + ': ' + q.question);
      item.setRequired(true);

      const optionKeys = ['a', 'b', 'c', 'd'];
      const choices = optionKeys.map((k) => {{
        const text = q.options[k];
        const isCorrect = q.correct === k;
        return item.createChoice(text, isCorrect);
      }});

      item.setChoices(choices);
    }});

    created.push({{
      title: form.getTitle(),
      id: form.getId(),
      editUrl: form.getEditUrl(),
      publishedUrl: form.getPublishedUrl()
    }});
  }});

  const ss = SpreadsheetApp.create('NH390_Forms_Created_' + new Date().toISOString().slice(0, 10));
  const sh = ss.getActiveSheet();
  sh.appendRow(['Title', 'Form ID', 'Edit URL', 'Published URL']);
  created.forEach((f) => sh.appendRow([f.title, f.id, f.editUrl, f.publishedUrl]));

  Logger.log('Đã tạo ' + created.length + ' forms. Sheet link: ' + ss.getUrl());
  return created;
}}
"""


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    questions = parse_questions(SRC_DOCX)
    forms = build_forms(questions)

    (OUT_DIR / "quiz_data.json").write_text(
        json.dumps(
            {
                "source": str(SRC_DOCX),
                "total_questions": len(questions),
                "chunk_size": CHUNK_SIZE,
                "forms": forms,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    (OUT_DIR / "Code.gs").write_text(build_apps_script(forms), encoding="utf-8")

    readme = (
        "# Tạo Google Form Quiz từ NH_390\n\n"
        "## File trong thư mục\n"
        "- `quiz_data.json`: dữ liệu câu hỏi\n"
        "- `Code.gs`: script Google Apps Script tạo form tự động\n\n"
        "## Cách chạy\n"
        "1. Mở https://script.new\n"
        "2. Tạo project mới\n"
        "3. Dán nội dung `Code.gs`\n"
        "4. Chạy hàm `createAllQuizForms`\n"
        "5. Cấp quyền khi Google hỏi\n\n"
        f"- Tổng câu: {len(questions)}\n"
        f"- Số form: {len(forms)}\n"
        f"- Mỗi form tối đa: {CHUNK_SIZE} câu\n"
    )
    (OUT_DIR / "README.txt").write_text(readme, encoding="utf-8")

    print("TOTAL_QUESTIONS", len(questions))
    print("FORMS", len(forms))
    print("OUT_DIR", OUT_DIR)


if __name__ == "__main__":
    main()
