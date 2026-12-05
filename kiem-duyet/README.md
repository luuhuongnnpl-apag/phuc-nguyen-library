# Quy trình soạn thảo học liệu PNL

1. Xác định phạm vi và ngày áp dụng. Tìm văn bản trên [Cơ sở dữ liệu quốc gia về pháp luật](https://vbpl.moj.gov.vn/) hoặc [Công báo điện tử](https://congbao.chinhphu.vn/). Ghi tên, số hiệu, cơ quan ban hành, phiên bản, đường dẫn toàn văn và tình trạng hiệu lực.
2. Đọc toàn văn từng nguồn trước khi viết, gồm phụ lục liên quan, điều khoản chuyển tiếp và các văn bản sửa đổi hoặc thay thế ảnh hưởng đến nội dung. Nếu chỉ thấy trích đoạn, bản thiếu trang, tệp lỗi hoặc nguồn yêu cầu quyền truy cập, ghi **Chờ toàn văn** kèm tên, URL, lỗi và phần bị ảnh hưởng. Dừng phần đó cho tới khi có bản đọc được.
3. Đối chiếu từng nhận định, đáp án và giải thích với điều, khoản, điểm cụ thể. Phân biệt quy định với phần diễn giải. Dùng tình huống do giảng viên cung cấp hoặc sự việc có nguồn được phép dùng. Không hư cấu dữ kiện, án lệ, trích dẫn, thời hạn hoặc thẩm quyền.
4. Lưu nháp và bổ sung hồ sơ tại mục **Đối chiếu căn cứ pháp lý**. Chỉ xác nhận đã đọc khi đã kiểm tra toàn văn và phiên bản nội dung đang lưu. Câu nhập từ tệp hoặc AI luôn vào nháp. Nội dung có sửa đổi cần đối chiếu lại.

## Nội dung cập nhật qua GitHub

Danh sách `moc-chua-doi-chieu.json` là dấu nội dung có sẵn tại mốc rà soát. Mục giữ nguyên được ghi nhận là **chưa đối chiếu**, kể cả khi website đang hiển thị. Với mục mới hoặc đã sửa, thêm hồ sơ tương ứng vào `ho-so.json`. Chạy `python tools/kiem_tra_can_cu.py --dau-noi-dung` để lấy SHA-256 của phiên bản đang duyệt. Giữ nguyên danh sách mốc khi cập nhật học liệu.

```json
{
  "noi-dung/ma-hoc-phan/chuong-01.md": {
    "trang_thai": "da_duyet",
    "sha256": "<SHA-256 của nội dung đã đối chiếu>",
    "nguoi_duyet": "<Tên người duyệt>",
    "doi_chieu": "<Mục, nhận định hoặc số câu → căn cứ và kết quả đối chiếu>",
    "nguon": [
      {
        "van_ban": "<Tên và số hiệu>",
        "url_toan_van": "<URL HTTPS trực tiếp mở toàn văn>",
        "vi_tri": "<Điều, khoản, điểm hoặc phụ lục>",
        "hieu_luc": "<Phiên bản, hiệu lực tại thời điểm áp dụng>",
        "ngay_doc": "<YYYY-MM-DD>",
        "da_doc_toan_van": true
      }
    ]
  }
}
```

Khi thiếu nguồn, ghi `trang_thai: "cho_nguon"` và `ly_do` gồm tên văn bản, URL, lỗi và mục bị ảnh hưởng. GitHub báo từng mục bị chặn, kể cả mục mới chưa có tệp nội dung. Đừng đưa bản nháp thiếu nguồn vào nhánh phát hành. Hồ sơ trong kho công khai chỉ chứa thông tin được phép chia sẻ.

Bộ kiểm tra xác minh hồ sơ có đủ trường và đúng phiên bản nội dung. Việc xác nhận đã đọc và kết luận đúng sai pháp lý thuộc về người duyệt. Nếu phát hiện văn bản thay đổi, đưa nội dung liên quan về trạng thái chờ đối chiếu trong lượt sửa tiếp theo.
