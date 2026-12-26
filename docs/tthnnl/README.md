# Hồ sơ quản lý TTHNNL
Bộ nhớ dự án thay cho việc nhắc lại lịch sử hội thoại.

- [PROJECT-CORE.md](PROJECT-CORE.md): mục tiêu, nguồn chuẩn, quy chuẩn bất biến.
- [PROJECT-STATUS.md](PROJECT-STATUS.md): cấu trúc và trạng thái đã xác minh.
- [PROJECT-BACKLOG.md](PROJECT-BACKLOG.md): việc cần xác minh/triển khai.
- [PROJECT-TEST.md](PROJECT-TEST.md): checklist kiểm thử/nghiệm thu.
- [Skill TTHNNL](../../.claude/skills/tthnnl/SKILL.md): hướng dẫn agent làm việc đúng module, gọn ngữ cảnh.

Bắt đầu phiên: AGENTS.md → PROJECT-CORE → STATUS/BACKLOG → chỉ module và test liên quan.

## Giao một việc

Chủ kho dùng [mẫu Issue](https://github.com/luuhuongnnpl-apag/phuc-nguyen-library/issues/new?template=tthnnl.md), giữ tiền tố `[TTHNNL] ` và điền mục tiêu, kết quả cần đạt, phần giữ nguyên. Cũng có thể viết một bình luận bắt đầu bằng `TTHNNL:` ở [hộp việc #105](https://github.com/luuhuongnnpl-apag/phuc-nguyen-library/pull/105). Chỉ dùng một trong hai cách. Không đóng hoặc gộp PR nháp này. Kho công khai, chỉ dùng thông tin giả định.

Xem [lượt xuất bản](https://github.com/luuhuongnnpl-apag/phuc-nguyen-library/actions/workflows/deploy.yml) và mở Summary để kiểm tra số hồ sơ, kiểm thử, thời gian, bản web và phục hồi. Kết quả nhận việc của Agent được gửi riêng cho chủ kho.

## Nhập hồ sơ đã duyệt

Chỉ thêm hồ sơ giáo dục giả định đã duyệt vào `data/tthnnl/approved/<số>.json`, mỗi tệp một hồ sơ. Mã và số giữ cố định để bảo toàn tiến độ. Không xóa, đổi số hoặc thay thế hồ sơ cũ khi thêm mới.

- Các trường chung gồm `approved` bằng true, `id` duy nhất bắt đầu bằng `quest_ccv_`, `number` là chuỗi hai chữ số từ 18 đến 99, `station`, `subject`, `parties` và `script`.
- Hạ dùng `ha`. Lấy cấu trúc hồ sơ 11 trong `assets/pnl-city/ha-quests.json`. Mã trong script phải khớp id, điểm lấy từ từng lựa chọn. Tuyến kết thúc ở bàn Hạ.
- Oanh dùng `notary`, Tuấn dùng `tuan`. Chỉ nhập dạng 26 bước chuẩn như hồ sơ 05 hoặc 08 trong `ccv-tap-su-01/dossiers.js`, chuyển thành JSON thuần. Trường `scores` chứa các cặp điểm đúng và sai theo thứ tự lựa chọn. Hồ sơ có cơ chế riêng phải kiểm thử riêng trước khi hỗ trợ.
- Chạy `node tools/test_vpcc.cjs` để thử bằng bản sao tạm. Trong bản dựng sạch, chạy `node tools/vpcc.cjs` một lần trước khi kiểm thử trình duyệt. Chỉ lưu JSON nguồn trên main. Các tệp ghép và mã phiên bản được tạo trong bản dựng Pages. Không sửa thủ công đầu ra.

Kiểm tra tự động chỉ xác nhận cấu trúc, tuyến, thao tác và tính nhất quán của dữ liệu. Chủ kho duyệt nội dung nghiệp vụ trước khi đưa vào khu vực đã duyệt.
