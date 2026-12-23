---
name: tthnnl
description: Làm việc trên Trung tâm thực hành nghề luật trong Phúc Nguyên Library: mã nguồn, thành phố 2.5D, NPC, nhiệm vụ, hồ sơ công chứng, kiểm thử và phát hành.
---

# Skill TTHNNL — tiết kiệm ngữ cảnh

## Bắt đầu phiên
1. Đọc `/AGENTS.md`.
2. Đọc `docs/tthnnl/PROJECT-CORE.md`.
3. Đọc `docs/tthnnl/PROJECT-STATUS.md` và `PROJECT-BACKLOG.md`.
4. Nếu task chạm kiến trúc/nạp mã, đọc thêm `docs/tthnnl/MODULE-MAP.md`.
5. Đọc checklist test và chỉ module liên quan.
6. Với nghiệp vụ pháp lý, đọc đúng tài liệu/kịch bản nguồn đã duyệt; không suy diễn.

## Entry point và module nhanh
- Thành phố 2.5D: `phong-thuc-hanh.html`.
- Phòng nghiệp vụ VPCC/NVVP: `hanh-trinh-nghe-luat-3d.html?entry=city`.
- Bản legacy: `hanh-trinh-nghe-luat-legacy.html`.
- Bản đồ: `city.js`; đi bộ: `promenade.js`; khung nhìn: `viewport-v1.js`.
- Nội thất: `indoor.js`, `justice-v*.html`; đời sống: `life-world.js`.
- Công chứng: `practice.js`; tiến độ/nhiệm vụ: `nvvp-daily.js`.
- Học viện Tư pháp: `academy-v6.js`; lịch: `schedule-ui.js`.
- Nhân vật: `figure-v1.js`, `pnl-avatar.js`, `pnl-wardrobe.js`.
- Tài khoản/lưu: `account.js`, `profile.js`; VPCC workroom: `nvvp-office.js`.
Xác nhận script/import thực tế trước khi sửa.

## Cách làm
- Phân loại task: CITY, INDOOR, NPC/TASK, PRACTICE, ACADEMY, AVATAR, DATA, QA.
- Một task một phạm vi và tiêu chí nghiệm thu.
- Search symbol/selector trước; đọc đoạn cần thiết, không nạp toàn bộ HTML lớn.
- Patch nhỏ; không rewrite phần đã đạt; giữ API, key, schema và dữ liệu.
- Không sửa cùng một file đồng thời ở nhiều agent/nhánh.
- Không tự tạo nghiệp vụ, nhiệm vụ, điểm thưởng hoặc nhánh luật sư khi chưa duyệt.
- Không thay đổi Firebase rules/dữ liệu cá nhân để tối ưu giao diện.

## Tiết kiệm token
- Dùng bộ hồ sơ dự án làm bộ nhớ bền; không gửi lại toàn bộ lịch sử.
- Chỉ trích đoạn mã liên quan; ưu tiên search symbol và đọc phạm vi nhỏ.
- Không đưa nhiều phương án khi yêu cầu đã rõ; chỉ hỏi khi thiếu quyết định thiết yếu.
- Báo cáo tối đa 4 ý: thay đổi; module; test/kết quả; việc còn chờ.
- Cập nhật STATUS/BACKLOG sau đầu việc; không đánh dấu DONE nếu thiếu bằng chứng.

## Test và phát hành
- Dùng `docs/tthnnl/PROJECT-TEST.md`, test theo phạm vi và hồi quy luồng nền.
- Xem diff, kiểm tra cú pháp, asset/route và log test.
- Chỉ nói “ĐẠT” khi test bắt buộc chạy thành công; chỉ nói “đã xuất bản” khi Pages deploy thành công và URL công khai đã xác minh.
- Không sửa workflow/Firestore rules ngoài phạm vi yêu cầu.
