# TTHNNL — PROJECT BACKLOG
Quy ước: **VERIFY** = cần xác minh; **TODO** = chưa triển khai/đang chờ; **DONE** = có bằng chứng nghiệm thu. Không tự đổi VERIFY thành DONE theo tên commit.

## P0 — xác minh trước khi thêm tính năng
- [ ] VERIFY — GitHub Actions của commit CITY và VPCC mới nhất: build/test/deploy.
- [ ] VERIFY — Trang PNL công khai, đối chiếu phiên bản và cache.
- [ ] VERIFY — Nhận nhiệm vụ từ NPC; bỏ chấm/điểm chỉ đường thừa; đến điểm tự mở dịch vụ/kho.
- [ ] VERIFY — Đồng bộ cơ chế này cho các không gian đã hỗ trợ; nơi chưa có kịch bản để chờ.
- [ ] VERIFY — Di chuyển tự do, cửa ra/vào, toàn cảnh ban đầu và zoom khi tương tác.
- [ ] VERIFY — Tỷ lệ nhân vật/NPC, cổ/đầu, chuyển động theo chuẩn VPCC.
- [ ] VERIFY — Đăng nhập và đồng bộ nhân vật, tiến độ, EXP/PN trên hai thiết bị thật. Đã thử hai phiên mô phỏng ở Bước 7–9.

## P1 — địa điểm và nghiệp vụ
- [ ] VERIFY — Bệnh viện: ngoại thất, nội thất, NPC, hoạt động.
- [ ] VERIFY — Viện kiểm sát: ngoại thất, nội thất, NPC, hoạt động.
- [ ] VERIFY — Cơ quan công an: ngoại thất, nội thất, NPC, hoạt động.
- [ ] TODO — Bảng phân công NPC/nhiệm vụ; kịch bản chưa có để CHỜ, không tự bịa nghiệp vụ.
- [ ] TODO — Hồ sơ công chứng tiếp theo theo tài liệu nguồn được duyệt, có checklist bước và điểm quyết định.

## P2 — tối ưu sau khi xác minh
- [x] DONE — Đo trên máy thử và đồng nhất URL của 4 script dùng chung khi đi từ thành phố sang VPCC. Xem số liệu và điều kiện đo trong PROJECT-STATUS.
- [ ] VERIFY — Đo lại trên Pages, tách thời gian chờ Firebase và vẽ giao diện, đối chiếu hai thiết bị thật với tài khoản thử.
- [ ] TODO — Đánh giá dữ liệu bài học có thể tách khỏi khởi tạo Academy, kiểm tra lần mở đầu tiên trước khi thay đổi.
- [x] DONE — Bước 4, chỉ tải nền Bệnh viện và Cơ quan công an khi mở từng phòng. Số liệu kiểm thử trong PROJECT-STATUS.
- [x] DONE — Bước 5, nạp 15 nền theo tầng và phòng, đã đo tổng khi chuyển tầng, quay lại và đi hết các địa điểm. Xem PROJECT-STATUS.
- [x] DONE — Bước 6, dùng lại hình nhân vật và canvas di chuyển, bỏ bộ hẹn giờ ở phòng không có NPC đi lại. Số đo và kiểm tra hình ảnh trong PROJECT-STATUS.
- [x] DONE — Bước 8, tách việc thu dọn cảnh khỏi lệnh thoát trong city, tránh tác động từ phòng cũ.
- [ ] TODO — Tách HTML lớn thành module khi có lợi kỹ thuật rõ, không refactor chỉ để giảm dòng.
- [x] DONE — Bước 9, bổ sung kiểm thử tự động cho đổi phòng, khôi phục nhân vật và chặn ghi đè vào luồng kiểm thử CITY/VPCC hiện có.

## Vận hành tự động
- [x] DONE — Tiếp nhận qua Issue và PR #105, tạo mẫu giao việc và xuất bản bằng Agent (#582).
- [x] DONE — Thử quy trình nhập hồ sơ ở thư mục tạm và kiểm tra tuyến của 17 hồ sơ hiện có trên 2 kích thước màn hình.
- [ ] VERIFY — Theo dõi lần sửa lỗi tự động và lần phục hồi thật nếu sự cố xảy ra. Không chủ động làm gián đoạn PNL.

## Quy tắc cập nhật
Chỉ đánh dấu DONE khi có test cụ thể và/hoặc commit + URL triển khai đã xác minh. Không lặp lại quy chuẩn bất biến ở PROJECT-CORE.
