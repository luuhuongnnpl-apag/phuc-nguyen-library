---
name: tthnnl
description: Làm việc trên Trung tâm thực hành nghề luật trong Phúc Nguyên Library: mã nguồn, thành phố 2.5D, NPC, nhiệm vụ, hồ sơ công chứng, kiểm thử và phát hành.
---

# Skill TTHNNL — tiết kiệm ngữ cảnh

## Bắt đầu phiên
1. Đọc `/AGENTS.md` (quy tắc cao nhất về kiến trúc, dữ liệu, bảo mật).
2. Đọc `docs/tthnnl/PROJECT-CORE.md`.
3. Đọc `PROJECT-STATUS.md` và `PROJECT-BACKLOG.md`.
4. Đọc checklist test và chỉ module liên quan đến yêu cầu.
5. Với nghiệp vụ pháp lý, đọc đúng tài liệu/kịch bản nguồn được duyệt; không suy diễn.

## Bản đồ module
- Trang tích hợp: `hanh-trinh-nghe-luat-3d.html`.
- Thành phố: `city.js`, `city.css`, `promenade.js`.
- Nội thất: `indoor.js`, `justice-v*.html`.
- Công chứng: `practice.js` và dữ liệu hồ sơ tương ứng.
- Học viện Tư pháp: `academy-v6.js`.
- NVVP: `nvvp-daily.js`, `nvvp-office.js`, `nvvp-bank.js`.
- Nhân vật/trang phục: `figure-v1.js`, `pnl-avatar.js`, `pnl-wardrobe.js`.
- Tài khoản/lưu: `account.js`, `profile.js`.
- Hiển thị/đối thoại: `cinematic-v6.css/js`, `dialogue-v1.css`, `viewport-v1.css/js`.
Xác nhận script/import thực tế trước khi sửa; bản đồ này chỉ là điểm bắt đầu.

## Cách làm
- Phân loại task: CITY, INDOOR, NPC/TASK, PRACTICE, ACADEMY, AVATAR, DATA, QA.
- Một task một phạm vi và tiêu chí nghiệm thu. Không gộp các nhóm không liên quan.
- Search symbol/selector trước; đọc đoạn cần thiết, không nạp toàn bộ HTML lớn nếu không cần.
- Patch nhỏ; không rewrite phần đã đạt; giữ API, key, schema và dữ liệu hiện hành.
- Không sửa cùng một file đồng thời ở nhiều agent/nhánh.
- Không tự tạo kịch bản pháp lý, NPC, nhiệm vụ, điểm thưởng hoặc nhánh luật sư khi chưa có duyệt.
- Không thay đổi Firebase rules/dữ liệu cá nhân chỉ để tối ưu giao diện.

## Tiết kiệm token
- Không tóm tắt lại PROJECT-CORE trong phản hồi.
- Dùng các file trạng thái làm bộ nhớ bền; không gửi lại toàn bộ lịch sử.
- Chỉ trích đoạn mã liên quan; ưu tiên search symbol và đọc phạm vi nhỏ.
- Không đưa nhiều phương án nếu yêu cầu đã rõ; chỉ hỏi một câu khi thiếu dữ liệu/quyết định thiết yếu.
- Báo cáo tối đa 4 ý: thay đổi; module; test/kết quả; việc còn chờ.
- Cập nhật STATUS/BACKLOG sau mỗi đầu việc; không đánh dấu DONE nếu thiếu bằng chứng.

## Test và phát hành
- Dùng `docs/tthnnl/PROJECT-TEST.md`, test theo phạm vi và hồi quy luồng nền bị ảnh hưởng.
- Xem diff, kiểm tra cú pháp, asset/route và log test.
- Chỉ nói “ĐẠT” khi test bắt buộc chạy thành công; chỉ nói “đã xuất bản” khi Pages deploy thành công và URL công khai đã xác minh.
- Tuân thủ quy trình GitHub Actions hiện hành; không sửa workflow hay Firestore rules ngoài phạm vi yêu cầu.
