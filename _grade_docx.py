import re
from docx import Document
from docx.shared import RGBColor
from pathlib import Path

in_path = Path(r"c:\Users\HP\Desktop\ôn tập\bo-cau-hoi-80-cau.docx")
out_path = Path(r"c:\Users\HP\Desktop\ôn tập\bo-cau-hoi-80-cau-da-to-do.docx")

doc = Document(in_path)
paras = doc.paragraphs

# locate answer section
ans_title_idx = None
for i,p in enumerate(paras):
    if p.text.strip().upper().startswith("ĐÁP ÁN"):
        ans_title_idx = i
        break
if ans_title_idx is None:
    raise SystemExit("Không tìm thấy mục ĐÁP ÁN")

# parse answer key at bottom
user_answers = {}
for p in paras[ans_title_idx+1:]:
    t = p.text.strip()
    m = re.match(r"^(\d+)\.\s*([ABCD])$", t)
    if m:
        user_answers[int(m.group(1))] = m.group(2)

# knowledge base from generated set
concepts = [
    ("Khả năng chia sẻ tài nguyên", "Cho phép nhiều hệ thống/người dùng cùng truy cập và dùng chung tài nguyên", "Resource Sharing"),
    ("Tính trong suốt", "Che giấu sự phân tán phức tạp để người dùng thấy như một hệ thống duy nhất", "Transparency"),
    ("Tính mở", "Khả năng kết hợp thành phần từ nhiều nhà sản xuất nhờ giao diện chuẩn", "Openness"),
    ("Tính co giãn", "Khả năng mở rộng hoặc thu hẹp mà vẫn duy trì chất lượng dịch vụ", "Scalability"),
    ("Kiến trúc phân tầng", "Tổ chức phần mềm theo các tầng, tầng trên gọi dịch vụ tầng dưới", "Layered"),
    ("Kiến trúc hướng đối tượng", "Các thành phần là đối tượng giao tiếp qua lời gọi phương thức", "Object-based"),
    ("Kiến trúc hướng sự kiện", "Thành phần gửi/nhận hoạt động theo cơ chế publish-subscribe", "Event-based"),
    ("Kiến trúc hướng dữ liệu", "Các thành phần trao đổi qua kho dữ liệu dùng chung", "Data-centered"),
    ("Microservices", "Ứng dụng được chia thành nhiều dịch vụ nhỏ triển khai độc lập", "Microservices"),
    ("Kiến trúc tập trung", "Mô hình có server trung tâm phục vụ các client", "Centralized"),
    ("Kiến trúc không tập trung", "Các nút ngang hàng, không phụ thuộc server trung tâm", "Decentralized"),
    ("Kiến trúc hỗn hợp", "Kết hợp ưu điểm của tập trung và không tập trung", "Hybrid"),
    ("Middleware", "Tầng phần mềm trung gian giúp che giấu phức tạp mạng và hỗ trợ trong suốt", "Middleware"),
    ("Idempotent", "Gửi lại cùng yêu cầu nhiều lần vẫn không làm sai trạng thái hệ thống", "Idempotent"),
    ("DHT", "Bảng băm phân tán ánh xạ tài nguyên thành khóa và phân cho các nút", "DHT"),
    ("Edge Server", "Máy chủ biên đặt gần người dùng để giảm trễ truy cập nội dung", "Edge Server"),
    ("Publish-Subscribe", "Mô hình bên phát và bên nhận không cần biết trực tiếp nhau", "PubSub"),
    ("Thin Client", "Client chủ yếu là giao diện, xử lý chính nằm ở server/cloud", "Thin Client"),
    ("Thắt nút cổ chai", "Điểm nghẽn hiệu năng khi tải tập trung quá lớn tại một thành phần", "Bottleneck"),
    ("Portability", "Khả năng mang thành phần sang môi trường khác với ít thay đổi", "Portability"),
]
name_to_def = {n:d for n,d,_ in concepts}
name_to_eng = {n:e for n,_,e in concepts}
name_to_goal = {
    "Khả năng chia sẻ tài nguyên": "Tối ưu khai thác tài nguyên chung và giảm đầu tư riêng lẻ",
    "Tính trong suốt": "Giảm lộ chi tiết kỹ thuật phân tán cho người dùng cuối",
    "Tính mở": "Tăng khả năng tương tác giữa thành phần khác nhà sản xuất",
    "Tính co giãn": "Giữ chất lượng dịch vụ khi quy mô tải thay đổi",
    "Kiến trúc phân tầng": "Tách lớp chức năng để dễ thay đổi và bảo trì",
    "Kiến trúc hướng đối tượng": "Đảm bảo kết nối lỏng qua giao tiếp đối tượng",
    "Kiến trúc hướng sự kiện": "Xử lý giao tiếp bất đồng bộ theo sự kiện",
    "Kiến trúc hướng dữ liệu": "Trao đổi gián tiếp thông qua kho dữ liệu chung",
    "Microservices": "Triển khai và mở rộng độc lập từng dịch vụ",
    "Kiến trúc tập trung": "Quản trị chính sách tập trung và dễ kiểm soát",
    "Kiến trúc không tập trung": "Giảm phụ thuộc điểm trung tâm và tăng phân tán",
    "Kiến trúc hỗn hợp": "Cân bằng quản trị dễ với mở rộng tốt",
    "Middleware": "Chuẩn hóa giao tiếp và che giấu phức tạp hạ tầng",
    "Idempotent": "An toàn khi retry yêu cầu do lỗi mạng",
    "DHT": "Định vị tài nguyên phân tán theo khóa hiệu quả",
    "Edge Server": "Rút ngắn thời gian phản hồi cho người dùng cuối",
    "Publish-Subscribe": "Tách rời bên phát và bên nhận theo đăng ký",
    "Thin Client": "Giảm tải xử lý tại thiết bị đầu cuối",
    "Thắt nút cổ chai": "Nhận diện điểm nghẽn gây quá tải hệ thống",
    "Portability": "Dễ di chuyển thành phần giữa các môi trường",
}
all_names = {n for n,_,_ in concepts}
all_eng = {e for _,_,e in concepts}

# parse questions/options section
q_data = {}  # qnum -> {'stem':..., 'options':{A:text...}, 'opt_para_idx':{A:idx...}}
current_q = None
for i,p in enumerate(paras[:ans_title_idx]):
    t = p.text.strip()
    qm = re.match(r"^Câu\s+(\d+)\.\s*(.*)$", t)
    if qm:
        current_q = int(qm.group(1))
        q_data[current_q] = {'stem': t, 'options': {}, 'opt_para_idx': {}}
        continue
    om = re.match(r"^([ABCD])\.\s*(.*)$", t)
    if om and current_q is not None:
        lab = om.group(1)
        q_data[current_q]['options'][lab] = om.group(2)
        q_data[current_q]['opt_para_idx'][lab] = i

# infer correct answer
inferred = {}
for qnum, data in q_data.items():
    stem = data['stem']
    opts = data['options']
    correct_text = None

    if stem.startswith("Câu") and "Khái niệm nào trong hệ phân tán" in stem:
        for v in opts.values():
            if v in all_names:
                correct_text = v
                break
    elif "Thuật ngữ tiếng Anh" in stem:
        for v in opts.values():
            if v in all_eng:
                correct_text = v
                break
    elif "Phát biểu nào đúng nhất về" in stem:
        m = re.search(r"Phát biểu nào đúng nhất về\s*(.+?)\?$", stem)
        if m:
            concept = m.group(1).strip()
            correct_text = name_to_def.get(concept)
    elif "Trong bối cảnh hệ phân tán" in stem and "chủ yếu giúp đạt mục tiêu nào" in stem:
        m = re.search(r"Trong bối cảnh hệ phân tán,\s*(.+?)\s*chủ yếu", stem)
        if m:
            concept = m.group(1).strip()
            correct_text = name_to_goal.get(concept)

    if correct_text:
        for lab, txt in opts.items():
            if txt == correct_text:
                inferred[qnum] = lab
                break

# highlight only wrong questions: color the true option in red
wrong = []
for qnum, true_lab in inferred.items():
    user_lab = user_answers.get(qnum)
    if user_lab is None or user_lab == true_lab:
        continue
    wrong.append((qnum, user_lab, true_lab))
    p_idx = q_data[qnum]['opt_para_idx'].get(true_lab)
    if p_idx is not None:
        para = paras[p_idx]
        for run in para.runs:
            run.font.color.rgb = RGBColor(0xFF, 0x00, 0x00)

# add summary note near answer title
note = doc.add_paragraph()
note.add_run(f"\nTổng số câu sai đã tô đỏ đáp án đúng: {len(wrong)}")

# save
out_path.parent.mkdir(parents=True, exist_ok=True)
doc.save(out_path)
print(f"WROTE: {out_path}")
print(f"WRONG_COUNT: {len(wrong)}")
