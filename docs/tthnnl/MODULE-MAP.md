# TTHNNL — MODULE MAP
Bản đồ phụ thuộc rút gọn, rà soát 23/12/2026. Đây là sơ đồ phụ thuộc runtime qua global, không phải sơ đồ import ES module.

## Luồng trang
`index.html` → `phong-thuc-hanh.html` → nạp module nền → `PNLSync.start()` → xác thực/khôi phục → nạp `city.js` từ `data-city-src` → dựng thành phố.
Từ thành phố, vào VPCC/NVVP → `hanh-trinh-nghe-luat-3d.html?entry=city` → `nvvp-office.js`.
`hanh-trinh-nghe-luat-legacy.html` không phải entry point mặc định.

## Thứ tự nạp trang thành phố
1. `promenade.js` → PNLWalk.
2. `viewport-v1.js` → PNLView (cần PNLFigure + PNLWalk khi mount; lời gọi được thực hiện sau khi trang đã nạp các module).
3. `toan-quoc.js` và CSS liên quan.
4. `account.js` → PNLSync; tải Firebase App trước, rồi Auth + Firestore song song khi cần tài khoản online.
5. `academy-v6.js` → PNLAcademyBank.
6. `practice.js` → PNLPractice (tham chiếu PNLDaily/PNLCinematic/PNLSync khi chạy nghiệp vụ).
7. `nvvp-daily.js` → PNLDaily.
8. `schedule-ui.js` → PNLSchedule (dùng PNLDaily).
9. `pnl-avatar.js` → PNLAvatar.
10. `figure-v1.js` → PNLFigure.
11. `pnl-wardrobe.js` → PNLWardrobe.
12. `cinematic-v6.js` → PNLCinematic.
13. `life-world.js` → PNLLife.
14. `indoor.js` → PNLIndoor.
15. `profile.js` → PNLProfile.
16. `city.js` được nạp động sau khi tài khoản sẵn sàng → PNCity.

## Quy tắc tối ưu
- Không thêm `async` hoặc `defer` hàng loạt: phá thứ tự global và có thể khiến lời gọi runtime gặp undefined.
- Chỉ tách/lazy-load module khi chứng minh được không cần ở startup và đã có test route cho module được tải lần đầu.
- Tránh chuyển thành ES modules hàng loạt trong một lần; phụ thuộc vòng và trạng thái dùng chung khiến refactor lớn khó nghiệm thu.
- Duy trì cache-busting query theo version khi thay đổi JS/CSS; không đổi URL tài nguyên không liên quan.
- Tài nguyên ảnh lớn nên tải theo nơi dùng và dùng bản mobile đã có; không thay hàng loạt định dạng/ảnh nếu chưa đo hiệu năng.

## Vùng phụ thuộc chéo cần lưu ý
- PNLDaily ↔ PNLPractice/PNLWardrobe (gọi hàm runtime).
- PNLIndoor ↔ PNLPractice/PNLDaily/PNLWalk/PNLView.
- PNLLife ↔ PNLDaily/PNLWardrobe/PNLWalk/PNLView/PNLSchedule.
- PNCity điều phối gần như toàn bộ module trên.
- Tài khoản và lưu tiến độ đi qua PNLSync; không thay local/online storage hoặc key nếu không có kế hoạch tương thích dữ liệu cũ.
