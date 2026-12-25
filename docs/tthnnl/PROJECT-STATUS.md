# TTHNNL — PROJECT STATUS
Cập nhật ngày 25/12/2026 · Bước 3, tải trang và bộ nhớ đệm.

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

## Bước 3 — Thành phố và VPCC

- Bước 3.1 đã xác nhận bản `sync02` trên trang thành phố sau Actions #554. Trang VPCC nay dùng cùng URL cho account, nvvp-daily, pnl-wardrobe và cinematic-v6 với thành phố. Chỉ thay bốn tham số phiên bản trong HTML. Khi cập nhật một tệp chung, kiểm tra cả hai trang.
- Đo tại máy thử với Chromium 149, máy chủ HTTP cục bộ, HTML không lưu cache, tài nguyên tĩnh lưu 600 giây, không nén. Hồ sơ NVVP giả lập, không tính Firebase, font ngoài hoặc độ trễ Internet. Mốc gốc `885012a`. Mỗi trường hợp 3 lần trước và 3 lần sau. 390 px là mô phỏng điện thoại.
- Bảng ghi trung vị trước sửa. Thời gian đo tới khung hình đầu có nút đích VPCC hoặc cửa phòng hiển thị và không bị vô hiệu hóa. Số yêu cầu qua mạng tính cả HTML, bỏ lượt lấy từ cache.

| Trang | Rộng | Yêu cầu lần đầu / lặp lại | Byte nội dung lần đầu / lặp lại | Thời gian lần đầu / lặp lại (ms) |
|---|---:|---:|---:|---:|
| Thành phố | 1366 | 34 / 1 | 2 342 915 / 6 458 | 328 / 147 |
| Thành phố | 390 | 34 / 1 | 2 016 751 / 6 458 | 491 / 264 |
| VPCC | 1366 | 21 / 1 | 1 670 313 / 391 874 | 483 / 332 |
| VPCC | 390 | 21 / 1 | 1 670 313 / 391 874 | 504 / 294 |

**Chuyển từ thành phố đã có cache sang VPCC lần đầu** giảm từ 9 xuống 5 yêu cầu, từ 168 041 xuống 57 167 byte JS trong cả 6 cặp đo. Tổng nội dung từ 906 975 xuống 796 099 byte. Trung vị hiển thị 580 → 307 ms ở 1366 px và 374 → 367 ms ở 390 px. Thời gian dao động lớn, chỉ kết luận giảm tải trùng. Mở trực tiếp từng trang với cache trống không giảm số yêu cầu.

**Rà soát phụ thuộc.** Giữ thứ tự khởi tạo Daily và Wardrobe trước Indoor, giữ quan hệ gọi qua lại Practice và Daily. Mã dự phòng quán cà phê trong city.js có thể trùng luồng Indoor, cần kiểm tra đường gọi trước khi loại bỏ. Ảnh public-services.webp (487 356 byte) dùng cả trên bản đồ qua viewport-v1.css. Giữ ảnh này khi khởi động. Nền phòng VPCC được nạp khi vào phòng. Có thể khảo sát tách dữ liệu bài học trong academy-v6.js khi mở lớp nếu có kiểm thử lần đầu vào học. Chưa đủ bằng chứng để xóa tài nguyên hoặc hoãn nạp toàn bộ module.

**Kiểm thử cục bộ.** 1366 và 390 px đi từ thành phố vào ngân hàng, trở về, vào VPCC, gặp Oanh, photo, bàn giao và tải lại. Giữ trạng thái hoàn thành, 5 EXP và 5 005 PN. Mô phỏng Auth và Firestore với hai phiên độc lập đã kiểm tra khách, sai định danh, từ chối quyền đọc, lưu và khôi phục nhân vật, chặn ghi đè bản mới. Đăng nhập mới và đồng bộ trên hai thiết bị thật vẫn cần kiểm chứng.
