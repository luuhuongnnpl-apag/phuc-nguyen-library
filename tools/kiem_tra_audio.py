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
    def test_rights_for_book_podcast(self):
        for kind in ("book","podcast"):
            self.item["kind"]=kind
            self.item.pop("rights_note",None)
            with self.assertRaises(ValueError):p.validate(self.item)
            self.item["rights_note"]="Authorized adaptation"
            p.validate(self.item)
    def test_audit_source_change(self):
        self.approve()
        digest=p.review_digest(self.item)
        data=b"unit-test audio bytes"
        ah=p.sha(data)
        ver=p.sha((digest+ah).encode())[:12]
        url=f"data/audio/media/test-{ver}.mp3"
        f=p.ROOT/url
        f.parent.mkdir(parents=True)
        f.write_bytes(data)
        catalog=p.ROOT/"data/audio/catalog.json"
        patch.object(p,"CATALOG",catalog).start()
        entry={**self.item,"access":"course","published":True,"version":ver,"review_digest":digest,"url":url,"audio_sha256":ah}
        p.write_json(catalog,{"version":1,"items":[entry]})
        p.audit(None)
        self.assertEqual(p.read_json(p.ROOT/"data/audio/status.json")["items"][0]["state"],"ready")
        self.source.write_text("Changed",encoding="utf-8")
        p.audit(None)
        self.assertEqual(p.read_json(p.ROOT/"data/audio/status.json")["items"][0]["state"],"review")
    def test_invalid_path_rejected(self):
        self.item["course"]="../private"
        with self.assertRaises(ValueError):p.validate(self.item)

if __name__=="__main__":unittest.main()
