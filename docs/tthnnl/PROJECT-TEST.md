# TTHNNL — TEST & ACCEPTANCE

## Trước khi sửa
- [ ] Đọc AGENTS.md, PROJECT-CORE và mục STATUS/BACKLOG liên quan.
- [ ] Xác định module, symbol, phụ thuộc và hành vi phải giữ.
- [ ] Có kịch bản nguồn đã duyệt nếu sửa nghiệp vụ pháp lý.
- [ ] Có phương án bảo toàn tiến độ/dữ liệu người dùng.

## CITY / di chuyển
- [ ] Bản đồ mở toàn cảnh, tỷ lệ hợp lý.
- [ ] Di chuyển tự do; không khóa vào marker/nút.
- [ ] Không trượt, giật, xuyên vật cản vô lý.
- [ ] Cửa vào/ra đúng nội thất và trở về đúng vị trí thành phố.
- [ ] NPC đứng/ngồi trên mặt sàn, không chắn lối.

## INDOOR / địa điểm
- [ ] Mở đầu full-size, nhìn bao quát.
- [ ] Zoom cận đúng quầy/bàn/đối tượng khi tương tác; thoát thì zoom out.
- [ ] Cửa ra/vào hoạt động, không dùng tab giả lập.
- [ ] Tỷ lệ người/NPC/nội thất hài hòa, font đúng.
- [ ] Không có marker/điểm định vị thừa.

## NPC / nhiệm vụ / dịch vụ
- [ ] Lễ tân chỉ chào hỏi; NPC nghiệp vụ giao nhiệm vụ đúng vai.
- [ ] Chỉ một nhiệm vụ chính tính điểm tại một thời điểm.
- [ ] Đến đúng điểm sau khi nhận nhiệm vụ thì tự mở đúng dịch vụ/kho.
- [ ] Hoàn tất đúng điều kiện, không cộng điểm trùng.
- [ ] Địa điểm chưa có kịch bản không tự sinh nhiệm vụ.

## PRACTICE / hồ sơ công chứng
- [ ] Đúng hồ sơ, vai trò NPC và bàn làm việc.
- [ ] Đúng thứ tự bước/tài liệu/lựa chọn/điểm quyết định theo kịch bản nguồn.
- [ ] Phản hồi đúng/sai đúng; không thay nhập liệu bằng lựa chọn nếu chưa duyệt.
- [ ] Hoàn tất, EXP/PN đúng, không cộng trùng.
- [ ] Hồi quy hồ sơ khác nếu dùng chung engine/state/data.

## DATA / lưu tiến độ
- [ ] Đăng nhập/khôi phục phiên đúng.
- [ ] Nhân vật, trang phục, nhiệm vụ, EXP/PN còn sau refresh.
- [ ] Đồng bộ đúng tài khoản giữa thiết bị nếu luồng thay đổi.
- [ ] Không lộ dữ liệu cá nhân/token/quyền ghi ở frontend.
- [ ] Không đổi Firestore rules nếu task không yêu cầu.

## Hồi quy tối thiểu trước phát hành
- [ ] Mở trang desktop và mobile.
- [ ] Vào thành phố, vào một nội thất, ra lại thành phố.
- [ ] Đăng nhập và tải nhân vật/tiến độ.
- [ ] Nhận một nhiệm vụ, đến đích, mở đúng tương tác.
- [ ] Một hồ sơ công chứng đại diện nếu thay engine nghiệp vụ.
- [ ] Không có lỗi JS nghiêm trọng hoặc asset 404 thiết yếu.

## Kết luận
- **ĐẠT**: toàn bộ test bắt buộc trong phạm vi đã chạy và đạt.
- **ĐẠT CÓ ĐIỀU KIỆN**: còn hạn chế không chặn phát hành, được chủ dự án chấp thuận.
- **KHÔNG ĐẠT**: lỗi chặn luồng, mất dữ liệu, sai nghiệp vụ hoặc test thất bại.
- **CHƯA KIỂM CHỨNG**: thiếu môi trường/log; tuyệt đối không gọi là ĐẠT.
