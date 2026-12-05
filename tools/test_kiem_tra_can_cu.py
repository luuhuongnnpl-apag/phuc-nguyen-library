import unittest

import kiem_tra_can_cu as gate


class DuyetToanVan(unittest.TestCase):
    def setUp(self):
        self.text = "Mục đã được đối chiếu"
        self.source = {
            "van_ban": "Văn bản mẫu",
            "url_toan_van": "https://example.org/toan-van.pdf",
            "vi_tri": "Khoản 1 Điều 2",
            "hieu_luc": "Phiên bản tháng 1/2025",
            "ngay_doc": "2025-01-01",
            "da_doc_toan_van": True,
        }
        self.review = {
            "trang_thai": "da_duyet",
            "sha256": gate.digest(self.text),
            "nguoi_duyet": "Người duyệt thử",
            "doi_chieu": "Đoạn 1 đối chiếu khoản 1 Điều 2",
            "nguon": [self.source],
        }

    def test_du_hoso(self):
        self.assertEqual(gate.failure(self.text, self.review), "")

    def test_thieu_xac_nhan_doc_hoac_sai_url(self):
        self.source["da_doc_toan_van"] = False
        self.assertIn("toàn văn", gate.failure(self.text, self.review))
        self.source["da_doc_toan_van"] = True
        self.source["url_toan_van"] = "https://"
        self.assertIn("toàn văn", gate.failure(self.text, self.review))

    def test_sua_noi_dung_sau_khi_duyet(self):
        self.assertIn("đã thay đổi", gate.failure(self.text + " sửa", self.review))

    def test_can_cu_danh_dau_cho_nguon(self):
        text = "> CS: Điều 2 [KIỂM TRA]"
        self.review["sha256"] = gate.digest(text)
        self.assertIn("cần kiểm tra", gate.failure(text, self.review))

    def test_bao_loi_khi_khong_mo_duoc(self):
        self.review.update(trang_thai="cho_nguon", ly_do="Văn bản A: tệp yêu cầu quyền đọc")
        self.assertIn("tệp yêu cầu quyền đọc", gate.failure(self.text, self.review))


if __name__ == "__main__":
    unittest.main()
