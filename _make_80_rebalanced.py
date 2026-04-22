import random, pathlib
from collections import Counter

out_dir = pathlib.Path(r"C:\Users\HP\Desktop\ôn tập")
out_dir.mkdir(parents=True, exist_ok=True)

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

# 4 templates/concept -> 80 questions
questions = []
for i, (name, definition, _) in enumerate(concepts):
    # Q type 1
    q1 = f"Khái niệm nào trong hệ phân tán được mô tả đúng là: {definition}?"
    questions.append((q1, name))

    # Q type 2
    q2 = f"Thuật ngữ tiếng Anh tương ứng đúng nhất với " + '"' + f"{name}" + '"' + " là gì?"
    eng = concepts[i][2]
    questions.append((q2, eng))

    # Q type 3
    q3 = f"Phát biểu nào đúng nhất về {name}?"
    questions.append((q3, definition))

    # Q type 4
    q4 = f"Trong bối cảnh hệ phân tán, {name} chủ yếu giúp đạt mục tiêu nào?"
    goal_map = {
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
    questions.append((q4, goal_map[name]))

if len(questions) != 80:
    raise SystemExit(f"Expected 80 questions, got {len(questions)}")

# Build distractor pools
all_names = [c[0] for c in concepts]
all_eng = [c[2] for c in concepts]
all_defs = [c[1] for c in concepts]
all_goals = [
    "Tối ưu khai thác tài nguyên chung và giảm đầu tư riêng lẻ",
    "Giảm lộ chi tiết kỹ thuật phân tán cho người dùng cuối",
    "Tăng khả năng tương tác giữa thành phần khác nhà sản xuất",
    "Giữ chất lượng dịch vụ khi quy mô tải thay đổi",
    "Tách lớp chức năng để dễ thay đổi và bảo trì",
    "Đảm bảo kết nối lỏng qua giao tiếp đối tượng",
    "Xử lý giao tiếp bất đồng bộ theo sự kiện",
    "Trao đổi gián tiếp thông qua kho dữ liệu chung",
    "Triển khai và mở rộng độc lập từng dịch vụ",
    "Quản trị chính sách tập trung và dễ kiểm soát",
    "Giảm phụ thuộc điểm trung tâm và tăng phân tán",
    "Cân bằng quản trị dễ với mở rộng tốt",
    "Chuẩn hóa giao tiếp và che giấu phức tạp hạ tầng",
    "An toàn khi retry yêu cầu do lỗi mạng",
    "Định vị tài nguyên phân tán theo khóa hiệu quả",
    "Rút ngắn thời gian phản hồi cho người dùng cuối",
    "Tách rời bên phát và bên nhận theo đăng ký",
    "Giảm tải xử lý tại thiết bị đầu cuối",
    "Nhận diện điểm nghẽn gây quá tải hệ thống",
    "Dễ di chuyển thành phần giữa các môi trường",
]

random.seed(20260420)
labels = ["A", "B", "C", "D"]
target_labels = labels * 20
random.shuffle(target_labels)

out_questions = ["BỘ CÂU HỎI TRẮC NGHIỆM (80 CÂU) - DỰA TRÊN TÀI LIỆU HỆ PHÂN TÁN", ""]
out_answers = ["ĐÁP ÁN (80 CÂU)", ""]

for idx, (q_text, correct) in enumerate(questions, start=1):
    if q_text.startswith("Thuật ngữ tiếng Anh"):
        pool = [x for x in all_eng if x != correct]
    elif q_text.startswith("Khái niệm nào"):
        pool = [x for x in all_names if x != correct]
    elif q_text.startswith("Phát biểu nào"):
        pool = [x for x in all_defs if x != correct]
    else:
        pool = [x for x in all_goals if x != correct]

    distractors = random.sample(pool, 3)
    random.shuffle(distractors)

    target = target_labels[idx - 1]
    options = {}
    options[target] = correct
    rem_labels = [l for l in labels if l != target]
    for l, text in zip(rem_labels, distractors):
        options[l] = text

    out_questions.append(f"Câu {idx}. {q_text}")
    for l in labels:
        out_questions.append(f"{l}. {options[l]}")
    out_questions.append("")

    out_answers.append(f"{idx}. {target}")

q_file = out_dir / "bo-cau-hoi-80-cau.txt"
a_file = out_dir / "dap-an-80-cau.txt"
q_file.write_text("\n".join(out_questions), encoding="utf-8")
a_file.write_text("\n".join(out_answers) + "\n", encoding="utf-8")

print("WROTE", q_file)
print("WROTE", a_file)
print("ANSWER DISTRIBUTION", dict(Counter(target_labels)))
