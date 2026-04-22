import re, random, pathlib
from collections import Counter
base = pathlib.Path(r"c:\Users\HP\Desktop\Tourguide")
out_dir = pathlib.Path(r"C:\Users\HP\Desktop\ôn tập")
q_path = base / "bo-cau-hoi-80-cau.txt"
a_path = base / "dap-an-80-cau.txt"
q_text = q_path.read_text(encoding="utf-8")
a_text = a_path.read_text(encoding="utf-8")

ans = {}
for line in a_text.splitlines():
    m = re.match(r"\s*(\d+)\.\s*([ABCD])\s*$", line)
    if m:
        ans[int(m.group(1))] = m.group(2)

pattern = re.compile(r"(Câu\s+(\d+)\.\s.*?)(?=\nCâu\s+\d+\.|\Z)", re.S)
blocks = list(pattern.finditer(q_text))
questions = []
for m in blocks:
    block = m.group(1).strip()
    n = int(m.group(2))
    lines = [ln.rstrip() for ln in block.splitlines() if ln.strip() != ""]
    stem = lines[0]
    opts = {}
    for ln in lines[1:]:
        mo = re.match(r"^([ABCD])\.\s*(.*)$", ln)
        if mo:
            opts[mo.group(1)] = mo.group(2)
    if len(opts) == 4 and n in ans:
        questions.append((n, stem, opts, ans[n]))

if len(questions) != 80:
    raise SystemExit(f"Expected 80 questions, got {len(questions)}")

labels = list("ABCD")
random.seed(20260420)
target = labels * 20
random.shuffle(target)

new_blocks = []
new_answers = []
for i, (n, stem, opts, old_correct) in enumerate(questions):
    target_label = target[i]
    correct_text = opts[old_correct]
    wrong_texts = [opts[l] for l in labels if l != old_correct]
    random.shuffle(wrong_texts)
    new_opts = {target_label: correct_text}
    remaining_labels = [l for l in labels if l != target_label]
    for l, t in zip(remaining_labels, wrong_texts):
        new_opts[l] = t
    block_lines = [stem] + [f"{l}. {new_opts[l]}" for l in labels]
    new_blocks.append("\n".join(block_lines))
    new_answers.append(f"{n}. {target_label}")

header = "CÂU HỎI TRẮC NGHIỆM (80 CÂU) - HỆ PHÂN TÁN\n"
new_q_text = header + "\n\n".join(new_blocks) + "\n"
new_a_text = "ĐÁP ÁN 80 CÂU\n\n" + "\n".join(new_answers) + "\n"

out_q = out_dir / "bo-cau-hoi-80-cau.txt"
out_a = out_dir / "dap-an-80-cau.txt"
out_q.write_text(new_q_text, encoding="utf-8")
out_a.write_text(new_a_text, encoding="utf-8")
print("WROTE", out_q)
print("WROTE", out_a)
print("DISTRIBUTION", dict(Counter([x.split('. ')[1] for x in new_answers])))
