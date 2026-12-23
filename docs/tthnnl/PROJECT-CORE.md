# TTHNNL — PROJECT CORE
Cập nhật: 23/12/2026

## Mục tiêu
Trung tâm thực hành nghề luật tích hợp trong Phúc Nguyên Library (PNL), không tạo hệ thống độc lập. Trọng tâm hiện tại: NVVP → Học viện Tư pháp → Công chứng viên tập sự → Công chứng viên. Chưa triển khai nhánh luật sư.

## Nguồn chuẩn
- Mã nguồn/nội dung tĩnh: repository này, nhánh main.
- Trang thành phố thực hành chính: `phong-thuc-hanh.html`.
- Phòng nghiệp vụ VPCC/NVVP được mở từ thành phố: `hanh-trinh-nghe-luat-3d.html?entry=city`.
- Bản legacy: `hanh-trinh-nghe-luat-legacy.html` (không dùng làm nguồn phát triển mặc định).
- Module: `assets/pnl-city/`; quy tắc PNL cao nhất: `/AGENTS.md`.
- Trạng thái: `PROJECT-STATUS.md`; module map: `MODULE-MAP.md`; backlog: `PROJECT-BACKLOG.md`; test: `PROJECT-TEST.md`.
- Skill agent: `.claude/skills/tthnnl/SKILL.md`.

## Quy chuẩn bất biến — không hỏi lại
1. TTHNNL tích hợp trong PNL, thống nhất nhận diện và font Phúc Nguyên Library.
2. Thành phố 2.5D liên thông; nhân vật di chuyển tự do, không bị khóa theo nút/marker; chuyển động tự nhiên, không trượt.
3. Cửa phải chuyển thực sự giữa thành phố và nội thất; không dùng tab thay thế việc ra/vào.
4. Địa điểm mở đầu ở toàn cảnh/full-size; chỉ zoom cận khi tương tác, thoát tương tác thì trả toàn cảnh.
5. Nội thất 2.5D thống nhất, tham chiếu VPCC Phúc Nguyên và Sở Tư pháp H.
6. Tỷ lệ nhân vật/NPC/nội thất/bối cảnh hài hòa; lấy tỷ lệ VPCC làm chuẩn. Đầu, cổ, vai, thân, tay, chân cân đối; không cổ dài/cục cổ/đầu rời/chân mất.
7. Nhân vật/NPC đứng ngồi đúng mặt sàn, quay mặt hợp lý khi giao tiếp; tên nhỏ gọn trên đầu.
8. Lễ tân chỉ chào hỏi, không giao nhiệm vụ khi vừa vào cửa.
9. Nhận nhiệm vụ từ NPC có trách nhiệm; sau khi nhận, đến đúng điểm thì tự mở đúng dịch vụ/kho hàng. Không có chấm chấm/marker/định vị thừa.
10. Một thời điểm chỉ có một nhiệm vụ chính được tính điểm; không cộng điểm cho nhiệm vụ chưa nhận/hoàn thành đúng quy trình.
11. Nghiệp vụ theo hồ sơ/kịch bản đã duyệt; không tự rút gọn bước pháp lý, sửa đáp án hoặc điểm quyết định. Chỉ sửa phần lỗi, giữ phần đã nghiệm thu.
12. Giai đoạn hiện tại chỉ phát triển nghề công chứng viên; không tự mở nhánh luật sư.
13. Bảo toàn tài khoản, nhân vật, tiến độ, EXP, PN, cấp bậc, trang phục và dữ liệu đồng bộ. Không reset/migrate nếu chưa được duyệt và kiểm thử.
14. Ưu tiên patch nhỏ theo module; không rewrite tệp lớn khi không có lý do kỹ thuật rõ.
15. Chỉ xuất bản khi test đạt; không tuyên bố test/deploy nếu chưa có bằng chứng.

## Cách làm
Mỗi yêu cầu có một phạm vi, tiêu chí nghiệm thu và commit rõ. Trước sửa xác định module/phụ thuộc/hành vi phải giữ; sau sửa xem diff, chạy test liên quan và hồi quy luồng nền. Không sửa cùng tệp đồng thời. Không thêm Firebase/collection/thư viện chỉ để sửa giao diện. Tuân thủ AGENTS.md về dữ liệu, quyền và bảo mật.

## Báo cáo ngắn
Chỉ gồm: (1) thay đổi, (2) file/module, (3) test và kết quả, (4) việc còn chờ/quyết định cần duyệt. Không kể lịch sử hoặc nhắc lại quy chuẩn bất biến.
