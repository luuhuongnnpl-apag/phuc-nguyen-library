# TTHNNL — PROJECT BACKLOG
Quy ước: **VERIFY** = cần xác minh; **TODO** = chưa triển khai/đang chờ; **DONE** = có bằng chứng nghiệm thu. Không tự đổi VERIFY thành DONE theo tên commit.

## Bước 3 · 24/12/2026

- [x] DONE — 3.2. Đo hai trang, hai khung nhìn, bộ nhớ đệm trống và đã có, thêm luồng thành phố vào VPCC. Số liệu trong PROJECT-STATUS.
- [x] DONE — 3.3. Kiểm kê ảnh, phụ thuộc và đường dự phòng. Đã thử dùng lại sáu ảnh VPCC trên máy cục bộ, giảm 165.298 byte khi đi từ thành phố. Mở thẳng khi chưa có bộ nhớ đệm tăng sáu yêu cầu.
- [ ] VERIFY — 3.4. Đăng nhập tài khoản thử trên PNL, đối chiếu trang phục, nhiệm vụ, EXP và PN, tải lại và kiểm tra xung đột ở phiên thứ hai. Tách thời gian chờ Firebase khỏi thời gian dựng cảnh. Không dùng bản lưu của người chơi.
- [ ] TODO — Chỉ sau nghiệm thu mới cập nhật main, theo dõi Actions, xác minh Pages và kiểm tra lại đường từ thành phố vào VPCC.

## P0 — xác minh trước khi thêm tính năng
- [ ] VERIFY — GitHub Actions của commit CITY và VPCC mới nhất: build/test/deploy.
- [ ] VERIFY — Trang PNL công khai, đối chiếu phiên bản và cache.
- [ ] VERIFY — Nhận nhiệm vụ từ NPC; bỏ chấm/điểm chỉ đường thừa; đến điểm tự mở dịch vụ/kho.
- [ ] VERIFY — Đồng bộ cơ chế này cho các không gian đã hỗ trợ; nơi chưa có kịch bản để chờ.
- [ ] VERIFY — Di chuyển tự do, cửa ra/vào, toàn cảnh ban đầu và zoom khi tương tác.
- [ ] VERIFY — Tỷ lệ nhân vật/NPC, cổ/đầu, chuyển động theo chuẩn VPCC.
- [ ] VERIFY — Lưu nhân vật, tiến độ, EXP/PN và đồng bộ.

## P1 — địa điểm và nghiệp vụ
- [ ] VERIFY — Bệnh viện: ngoại thất, nội thất, NPC, hoạt động.
- [ ] VERIFY — Viện kiểm sát: ngoại thất, nội thất, NPC, hoạt động.
- [ ] VERIFY — Cơ quan công an: ngoại thất, nội thất, NPC, hoạt động.
- [ ] TODO — Bảng phân công NPC/nhiệm vụ; kịch bản chưa có để CHỜ, không tự bịa nghiệp vụ.
- [ ] TODO — Hồ sơ công chứng tiếp theo theo tài liệu nguồn được duyệt, có checklist bước và điểm quyết định.

## P2 — tối ưu sau khi xác minh
- [ ] TODO — Tải module/ảnh theo địa điểm nếu có lợi và không gây lỗi chuyển cảnh.
- [ ] TODO — Giảm phụ thuộc chéo city, indoor, practice, life-world.
- [ ] TODO — Tách HTML lớn thành module khi có lợi kỹ thuật rõ, không refactor chỉ để giảm dòng.
- [ ] TODO — Test tự động cho điều hướng, nhận nhiệm vụ, mở dịch vụ, lưu tiến độ.

## Quy tắc cập nhật
Chỉ đánh dấu DONE khi có test cụ thể và/hoặc commit + URL triển khai đã xác minh. Không lặp lại quy chuẩn bất biến ở PROJECT-CORE.
