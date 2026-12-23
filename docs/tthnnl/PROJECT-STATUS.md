# TTHNNL — PROJECT STATUS
Cập nhật theo snapshot repository ngày 23/12/2026. Đây là rà soát cấu trúc/mã nguồn, không phải xác nhận runtime mới.

## Cấu trúc quan sát được
- Trang thực hành: `hanh-trinh-nghe-luat-3d.html` (khoảng 392 KB, 456 dòng tại snapshot).
- Script được trang nạp: account, nvvp-bank, academy-v6, practice, nvvp-daily, schedule-ui, pnl-avatar, figure-v1, pnl-wardrobe, cinematic-v6, profile, nvvp-office.
- Module hiện có trong `assets/pnl-city/`: city, indoor, life-world, promenade, dialogue, viewport, justice versions, toan-quoc và tài nguyên ảnh.
- `AGENTS.md` là quy tắc PNL; `CLAUDE.md` dẫn chiếu về AGENTS.md.

## Commit gần nhất đã quan sát trong lần rà soát
- `6089348`: VPCC — hồ sơ tập sự 04–08, trang phục theo vai, ghi nhận kiểm thử 26 bước.
- `ed1b9f7`: CITY-30 — mở rộng thành phố, di chuyển tự do, hội thoại NPC và tự mở dịch vụ khi đến gần.
- Snapshot main có commit workflow sau đó; cần kiểm tra Actions và deployment để kết luận trạng thái phát hành.

## Trạng thái phải phân biệt
- Có trong repository ≠ đã kiểm thử.
- Commit có thông điệp “ĐẠT” ≠ bằng chứng độc lập rằng mọi test đã đạt.
- Chỉ ghi “đã xuất bản” khi GitHub Pages deployment thành công và URL công khai phản ánh phiên bản mới.

## Việc cần xác minh
1. Kết quả GitHub Actions/build/test/deploy của commit mới nhất.
2. Phiên bản thực tế đang chạy trên PNL và cache.
3. Luồng nhận nhiệm vụ từ NPC, bỏ marker thừa, tự mở đúng dịch vụ/kho khi đến đích.
4. Đồng bộ cơ chế nhiệm vụ/tự mở dịch vụ giữa các không gian có hỗ trợ.
5. Ngoại thất + nội thất bệnh viện, Viện kiểm sát, cơ quan công an.
6. Di chuyển tự do, cửa ra/vào, full-size/zoom, tỷ lệ nhân vật/NPC và chuyển động.
7. Lưu nhân vật, tiến độ, EXP/PN và đồng bộ giữa thiết bị.

## Phạm vi rà soát
Đã xem metadata repo, cây tệp, trang thực hành, city.js, indoor.js, AGENTS.md, workflow deploy và commit gần nhất. Chưa chạy browser trên web công khai và chưa kiểm tra log Actions; các mục trên vẫn là VERIFY, không phải DONE.
