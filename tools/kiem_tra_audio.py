import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import audio_pipeline as p

class PipelineTest(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        root=Path(self.tmp.name)
        self.addCleanup(patch.stopall)
        patch.object(p,"ROOT",root).start()
        source=root/"noi-dung/luat-dat-dai/chuong-03.md"
        source.parent.mkdir(parents=True)
        source.write_text("Nguồn thí điểm",encoding="utf-8")
        self.source=source
        self.item={"schema":1,"id":"test","course":"luat-dat-dai","chapter":3,"title":"Test","kind":"lesson","source":"noi-dung/luat-dat-dai/chuong-03.md","source_sha256":p.sha(source.read_bytes()),"script":"Nội dung thí điểm. "*10,"status":"draft"}
    def approve(self):
        self.item["status"]="approved"
        self.item["review"]={"reviewer":"Test reviewer","digest":p.review_digest(self.item)}
    def test_draft_rejected_for_publication(self):
        with self.assertRaises(ValueError):p.validate(self.item,approved=True)
    def test_source_change_invalidates_approval(self):
        self.approve()
        p.validate(self.item,approved=True)
        self.source.write_text("Nguồn mới",encoding="utf-8")
        with self.assertRaises(ValueError):p.validate(self.item,approved=True)
    def test_script_change_invalidates_approval(self):
        self.approve()
        self.item["script"]+=" Sửa."
        with self.assertRaises(ValueError):p.validate(self.item,approved=True)
    def test_preview_rejected_and_audio_hash_checked(self):
        self.approve()
        data=b"test bytes"
        meta={"id":"test","digest":p.review_digest(self.item),"audio_sha256":p.sha(data),"preview":True}
        with self.assertRaises(ValueError):p.check_publish(self.item,meta,data)
        meta["preview"]=False
        p.check_publish(self.item,meta,data)
        with self.assertRaises(ValueError):p.check_publish(self.item,meta,b"changed")
    def test_invalid_path_rejected(self):
        self.item["course"]="../private"
        with self.assertRaises(ValueError):p.validate(self.item)

if __name__=="__main__":unittest.main()
