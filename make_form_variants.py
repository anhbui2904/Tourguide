import json
from pathlib import Path


BASE = Path(r"C:\Users\HP\Desktop\New folder (6)\google_forms_quiz_pack")


def build_script(forms):
    payload = json.dumps({"forms": forms}, ensure_ascii=False)
    return f"""const QUIZ_DATA = {payload};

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
      const optionKeys = ['a','b','c','d'];
      const choices = optionKeys.map((k) => item.createChoice(q.options[k], q.correct === k));
      item.setChoices(choices);
    }});

    created.push({{title: form.getTitle(), id: form.getId(), editUrl: form.getEditUrl(), publishedUrl: form.getPublishedUrl()}});
  }});

  const ss = SpreadsheetApp.create('NH390_Forms_Created_' + new Date().toISOString().slice(0,10));
  const sh = ss.getActiveSheet();
  sh.appendRow(['Title','Form ID','Edit URL','Published URL']);
  created.forEach((f) => sh.appendRow([f.title,f.id,f.editUrl,f.publishedUrl]));
  Logger.log('Đã tạo ' + created.length + ' forms. Sheet link: ' + ss.getUrl());
  return created;
}}
"""


def main():
    data = json.loads((BASE / "quiz_data.json").read_text(encoding="utf-8"))
    questions = []
    for form in data["forms"]:
        questions.extend(form["questions"])
    questions.sort(key=lambda x: x["number"])

    forms_390 = [
        {
            "title": "NH 390 - Full (1-390)",
            "description": "1 form gồm 390 câu",
            "questions": questions,
        }
    ]
    (BASE / "Code_1_form_390.gs").write_text(build_script(forms_390), encoding="utf-8")

    chunk = 50
    forms_50 = []
    for i in range(0, len(questions), chunk):
        part = questions[i : i + chunk]
        title = f"NH 390 - Quiz {i // chunk + 1:02d} ({part[0]['number']}-{part[-1]['number']})"
        forms_50.append(
            {
                "title": title,
                "description": "Chia 50 câu mỗi form",
                "questions": part,
            }
        )
    (BASE / "Code_split_50.gs").write_text(build_script(forms_50), encoding="utf-8")

    (BASE / "README_variants.txt").write_text(
        "Code_1_form_390.gs: tạo 1 form 390 câu\n"
        "Code_split_50.gs: chia 50 câu mỗi form\n"
        "Cách chạy: mở script.new, dán file mong muốn vào Code.gs, chạy createAllQuizForms().\n",
        encoding="utf-8",
    )
    print("DONE", len(forms_50))


if __name__ == "__main__":
    main()
