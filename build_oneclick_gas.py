import json
from pathlib import Path


BASE = Path(r"C:\Users\HP\Desktop\New folder (6)\google_forms_quiz_pack_x")
BANK_PATH = BASE / "quiz_bank_clean.json"
OUT_PATH = BASE / "PASTE_THIS_IN_SCRIPT_GOOGLE.gs"


def main():
    bank = json.loads(BANK_PATH.read_text(encoding="utf-8"))
    questions = bank["questions"]
    payload = json.dumps({"questions": questions}, ensure_ascii=False)

    script = f"""const QUIZ_BANK = {payload};

function tao50() {{ return taoQuiz_(50, 'NH390 - 50 câu'); }}
function tao100() {{ return taoQuiz_(100, 'NH390 - 100 câu'); }}
function taoHet() {{ return taoQuiz_(QUIZ_BANK.questions.length, 'NH390 - Toàn bộ'); }}

function taoQuiz_(count, title) {{
  const ds = QUIZ_BANK.questions.slice(0, Math.min(count, QUIZ_BANK.questions.length));
  const form = FormApp.create(title + ' (' + ds.length + ' câu)');
  form.setDescription('Tạo tự động từ NH_390_cau full dap an_x.docx');
  form.setIsQuiz(true);
  form.setShuffleQuestions(false);
  form.setProgressBar(true);

  ds.forEach((q) => {{
    const item = form.addMultipleChoiceItem();
    item.setTitle('Câu ' + q.number + ': ' + q.question);
    item.setRequired(true);

    const keys = ['a', 'b', 'c', 'd'];
    const seen = {{}};
    const choices = keys.map((k) => {{
      const raw = (q.options[k] || '').trim();
      const n = seen[raw] || 0;
      seen[raw] = n + 1;
      const txt = n === 0 ? raw : raw + '\\u200B'.repeat(n);
      return item.createChoice(txt, q.correct === k);
    }});
    item.setChoices(choices);
  }});

  Logger.log('EDIT_URL: ' + form.getEditUrl());
  Logger.log('PUBLIC_URL: ' + form.getPublishedUrl());
  return form.getEditUrl();
}}
"""
    OUT_PATH.write_text(script, encoding="utf-8")
    print("WROTE", OUT_PATH)
    print("TOTAL", len(questions))


if __name__ == "__main__":
    main()
