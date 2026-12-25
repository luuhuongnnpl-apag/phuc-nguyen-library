# Công ty luật Toàn Quốc — NPC nền 01

**Mục tiêu:** Làm rõ người chơi gặp ai, mỗi NPC phụ trách gì và tương tác nào được mở. Giữ nguyên sơ đồ hiện hành trong `assets/pnl-city/toan-quoc.js`: sảnh/hành lang và bốn phòng bên trong (Giám đốc, luật sư, tổng đài, tiếp khách). Không thêm NPC mới hoặc tự phát sinh nhiệm vụ ở cửa.

## Danh sách và chức năng

| NPC/điểm tương tác | Vị trí | Vai trò và giới hạn |
|---|---|---|
| **Mai — lễ tân** | Sảnh/hành lang | Chào, hỏi người chơi cần gặp ai và chỉ cửa. Chỉ làm lễ tân; không mở tuyển dụng, bảng việc hay nhiệm vụ. |
| **Vũ Hùng — Giám đốc** | Phòng Giám đốc | Điều hành, phân công luật sư phụ trách. Tạo hình chỉ lớn hơn Đoàn Gia Hứa một chút về tuổi; lời thoại nhắc người chơi báo luật sư hướng dẫn trước khi xử lý chuyên môn. |
| **Hà — luật sư hướng dẫn** | Phòng luật sư | Đầu mối tập sự. Giải thích phạm vi hỗ trợ và cách báo cáo; mở bảng tuyển dụng/việc làm đang có trong hệ thống. Không để Mai hoặc Giám đốc thay vai trò hướng dẫn này. |
| **Hương — luật sư** | Phòng luật sư | Hướng dẫn chuẩn bị buổi tư vấn và đối chiếu dự thảo với tài liệu nguồn. |
| **Chung — luật sư** | Phòng luật sư | Hướng dẫn lập bảng sự kiện, ghi nguồn dữ kiện và đánh dấu nội dung cần xác minh/tra cứu. |
| **Thương — luật sư** | Phòng luật sư | Hướng dẫn lập danh sách tài liệu và theo dõi thời hạn, tình trạng hồ sơ. |
| **Sơn — luật sư** | Phòng luật sư | Hướng dẫn ghi nhận buổi làm việc cùng luật sư; nội dung mới phải chuyển luật sư phụ trách xác nhận. |
| **Thảo — tổng đài** | Phòng tư vấn tổng đài | Đang ghi nhận yêu cầu ban đầu qua điện thoại để chuyển luật sư. |
| **Quỳnh — điều phối lịch và hỗ trợ thanh toán** | Phòng tư vấn tổng đài | Tra cứu công việc/lịch theo chức năng có sẵn và hướng dẫn phần thanh toán mô phỏng; không tư vấn pháp lý. |
| **Phương — tổng đài** | Phòng tư vấn tổng đài | Xác nhận lịch tư vấn với khách. |
| **Khách hàng theo hồ sơ** | Phòng tư vấn tiếp khách | Chưa đặt NPC tĩnh. Chỉ xuất hiện khi một kịch bản giao khách đến; cung cấp thông tin theo dữ kiện của hồ sơ. |
| **Máy photocopy** | Phòng luật sư | Điểm tương tác thiết bị, không phải NPC. Chỉ mở khi người chơi đến vị trí hoặc nhiệm vụ gọi đến. |

## Lời thoại và tương tác nền

- **Mai:** “Chào bạn đến Công ty luật Toàn Quốc. Bạn muốn gặp ai hoặc đến khu vực nào?” Sau đó chỉ bốn cửa hiện có. Không tự đưa bảng tuyển dụng/việc làm.
- **Vũ Hùng:** “Chào Hứa. Anh phân công luật sư phụ trách từng hồ sơ. Em trao đổi với luật sư hướng dẫn trước khi xử lý việc chuyên môn nhé.”
- **Hà:** “Chào Hứa. Chị là luật sư hướng dẫn của em. Em hỗ trợ nghiên cứu, sắp xếp thông tin và chuẩn bị dự thảo; nội dung gửi khách phải được luật sư phụ trách kiểm tra.” Hai mục hỏi nhanh: **Phạm vi công việc** và **Thông tin còn thiếu**. Hà là lối vào bảng việc hiện có.
- **Hương:** hỏi nhanh **Chuẩn bị buổi tư vấn** và **Rà soát dự thảo**.
- **Chung:** hỏi nhanh **Lập bảng sự kiện** và **Tra cứu căn cứ**.
- **Thương:** hỏi nhanh **Danh sách tài liệu** và **Theo dõi tiến độ**.
- **Sơn:** hỏi nhanh **Ghi nhận buổi làm việc** và **Khi chưa rõ yêu cầu**.
- **Thảo/Phương:** khi tương tác, chỉ mô tả đang nhận hoặc xác nhận cuộc gọi. Không tự chốt yêu cầu pháp lý của khách.
- **Quỳnh:** “Tôi là Quỳnh, phụ trách điều phối lịch hẹn và hỗ trợ thanh toán. Tôi không tư vấn pháp lý.” Giữ nút tra cứu việc đang có.

## Quy tắc

1. Khi vào sảnh, Mai chỉ chào và chỉ đường. Người chơi tự đi đến NPC mình cần gặp.
2. Hà là người hướng dẫn mặc định và đầu mối mở bảng việc. Những NPC khác trao đổi theo vai trò; chưa giao nhiệm vụ độc lập cho họ.
3. Chỉ giữ một nhiệm vụ hiện hành theo cơ chế PNL. Hội thoại của NPC không tự tạo nhiệm vụ song song.
4. Người tập sự ghi nhận, nghiên cứu, sắp xếp tài liệu và chuẩn bị dự thảo theo phân công. Khi gặp điểm chưa rõ, mâu thuẫn hoặc yêu cầu vượt phạm vi, NPC hướng người chơi báo luật sư hướng dẫn.
5. Khách hàng chưa được đặt cố định trong phòng tư vấn tiếp khách; chỉ sinh theo kịch bản đã có. Không thêm kho hồ sơ/lưu trữ mới trong lượt này.
6. Giữ tỷ lệ, trang phục, kiểu bảng tên và cách camera hội thoại hiện hành của Công ty luật; tên gọn, không che mặt, lối đi trong phòng luật sư vẫn thông thoáng.

## Kết quả của lượt NPC nền

- Năm luật sư đã có câu chào, vai trò hiển thị và hai lựa chọn trao đổi ngắn theo chức năng.
- Vũ Hùng và nhóm tổng đài có chức danh/lời thoại rõ hơn.
- Mai không còn là lối mở bảng việc; bảng việc vẫn truy cập được từ Hà và Quỳnh.
- Chưa thêm khách hàng giả lập hay nhiệm vụ mới. Các nhiệm vụ luật sư tập sự sẽ được nối sau khi bộ NPC nền được kiểm tra.
