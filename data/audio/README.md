# Audio Library — giai đoạn 1

- Trang chủ: `#audio-library`; học phần: `#aud:<id-hoc-phan>`. Mục Bài nghe có trong menu học phần desktop/mobile.
- Dùng trình phát HTMLAudio native, tốc độ 0,75–2×, tua 15 giây, Media Session nếu trình duyệt hỗ trợ. Tiến độ tự học lưu localStorage theo tài khoản/thiết bị và mã phiên bản audio, không tính điểm, không ghi Firestore.
- Demo MP3 2,8 giây chỉ để kiểm tra kỹ thuật; tạo bằng giọng máy eSpeak tiếng Việt (nội dung chào mừng), không phải bài giảng. Chưa có bài giảng chính thức.
- Quản trị có thể xem trước tệp âm thanh trên máy hoặc URL HTTPS trực tiếp; xem trước không tải tệp lên hay xuất bản.
- Xuất bản: chuẩn bị file MP3/M4A đã duyệt, dùng kho file được phép chia sẻ có HTTPS, hỗ trợ Content-Type âm thanh, HTTP Range và link trực tiếp. Có thể để file demo/nội dung nhỏ công khai trong GitHub, không để hàng loạt sách nói dung lượng lớn trong repo. Không dùng link xem trang Drive làm URL audio.
- Thêm một mục vào `data/audio/catalog.json`, ví dụ (thay URL, tên, mã và thời lượng bằng dữ liệu thật):

```json
{
  "id": "dat-dai-tai-chinh-01",
  "course": "luat-dat-dai",
  "chapter": 1,
  "order": 1,
  "title": "Khái quát chế độ tài chính về đất đai",
  "kind": "lesson",
  "url": "https://example.invalid/audio/01.mp3",
  "duration": 480,
  "version": "1",
  "access": "course",
  "published": true
}
```

kind: lesson/book/podcast. id duy nhất, course trùng mã học phần, duration tính theo giây, chapter là số chương đúng học liệu. Tăng version khi thay file/nội dung. Chỉ published=true mới hiện. Tài liệu hạn chế học phần dùng cổng PNL hiện hành (soft gate); URL GitHub/kho công khai không bảo mật cấp tệp. Không công bố nội dung bí mật, dữ liệu cá nhân hoặc sách không được phép chuyển thể. Tài liệu cần bảo vệ thật phải có backend kiểm tra quyền, không dùng schema giai đoạn 1.

Kiểm thử thực tế: mở trang chủ, mục Sách nói; khách chỉ xem danh mục và nghe demo; vào học phần hạn chế phải qua gate. Đăng nhập đúng quyền mở Bài nghe; thử MP3, tua, đổi tốc độ, tải lại, đổi tài khoản, mobile và khóa màn hình. Trình duyệt/OS quyết định phát nền; Media Session không bảo đảm chạy khi hệ điều hành tạm dừng ứng dụng. Chưa triển khai đồng bộ thiết bị, tạo TTS, thống kê, lưu trữ audio bảo vệ thật, upload trực tiếp lên kho hoặc cộng điểm.
