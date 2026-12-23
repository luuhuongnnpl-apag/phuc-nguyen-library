# TTHNNL — PROJECT STATUS
Cập nhật theo rà soát cấu trúc ngày 23/12/2026.

## Entry point và luồng nạp
- `index.html` liên kết sinh viên tới `phong-thuc-hanh.html` — trang thành phố 2.5D chính.
- `phong-thuc-hanh.html` nạp các module nền theo thứ tự script đồng bộ; `city.js` được đánh dấu `data-city-src` và chỉ nạp sau khi `PNLSync.start()` xác thực/khôi phục phiên.
- Từ thành phố, luồng vào VPCC/NVVP mở `hanh-trinh-nghe-luat-3d.html?entry=city`; trang này dùng `nvvp-office.js` cho phòng nghiệp vụ. `hanh-trinh-nghe-luat-legacy.html` là bản legacy riêng.
- Không thêm `async`/ `defer` tùy tiện vào script global: thứ tự khởi tạo hiện đang bảo đảm các global PNL có mặt trước khi module gọi chúng.

## Nhóm module
- Nền tảng: `account.js` (đăng nhập/đồng bộ và nạp city entry), `profile.js` (định danh nhân vật).
- Điều hướng/khung nhìn: `promenade.js` (PNLWalk), `viewport-v1.js` (PNLView), `figure-v1.js` (PNLFigure).
- Thành phố/nội thất: `city.js`, `city.css`, `indoor.js`, `life-world.js`, `cinematic-v6.js/css`, `dialogue-v1.css`.
- Nghiệp vụ/tiến độ: `practice.js`, `nvvp-daily.js`, `academy-v6.js`, `schedule-ui.js`.
- Nhân vật: `pnl-avatar.js`, `pnl-wardrobe.js`.
- VPCC/NVVP workroom route: `nvvp-office.js` và các tài nguyên office.
- Một số module/tài nguyên chuyên biệt được giữ trong repo dù không phải mọi route đều nạp chúng.

## Quan hệ phụ thuộc chính
- `PNLWalk` → `promenade.js`; `PNLView` → `viewport-v1.js`, phụ thuộc `PNLFigure` + `PNLWalk`.
- `PNLFigure` → `figure-v1.js`, dùng `PNLWardrobe` khi vẽ nhân vật.
- `PNLDaily` → `nvvp-daily.js`, gọi các dịch vụ `PNLPractice`, `PNLWardrobe`, `PNLProfile`, `PNLAcademyBank`, `PNLSync` trong các luồng nghiệp vụ.
- `PNLPractice` → `practice.js`, dùng `PNLDaily`, `PNLCinematic`, `PNLSync` trong các thao tác.
- `PNLIndoor` → `indoor.js`, dùng `PNLDaily`, `PNLWardrobe`, `PNLFigure`, `PNLCinematic`, `PNLWalk`, `PNLView`, `PNLPractice`.
- `PNLLife` → `life-world.js`, dùng `PNLDaily`, `PNLWardrobe`, `PNLFigure`, `PNLWalk`, `PNLSchedule`, `PNLView`, `PNLSync`.
- `PNLCity` → `city.js`, là entry orchestration; sử dụng profile, walk, sync, daily, figure, practice, life, cinematic, indoor, wardrobe, schedule và view.
- Đây là phụ thuộc qua global và một số chỉ được gọi lúc runtime, không phải ES module import. Giữ thứ tự nạp hiện hành cho đến khi có test dependency riêng.

## Tối ưu đã thực hiện
- Trong `account.js`: tải Firebase App trước; sau đó tải Firebase Auth và Firestore song song bằng `Promise.all`. Hai SDK compat này đều phụ thuộc Firebase App nên không chạy song song cả ba.
- Không đổi schema, quyền, Firestore rules, key lưu hoặc luồng đăng nhập.
- Không áp dụng lazy-load sâu/async/defer cho module thành phố vì các module chia sẻ nhiều global và có phụ thuộc vòng qua hàm runtime; lợi ích chưa đủ để biện minh rủi ro.

## Bằng chứng và giới hạn
- Đã kiểm tra entry page, script order, dynamic city loader, module headers/exports và các tham chiếu global của các module chính.
- Chưa có browser profiling định lượng; tối ưu hiện tại là giảm thời gian chờ nạp SDK auth/firestore, không khẳng định mức tăng tốc cụ thể.
- Kết quả kiểm thử và Pages deployment của commit tối ưu sẽ được cập nhật sau GitHub Actions.
