from check_pnl_release import manifest, verify, MARKER
import json
import unittest


class TestRelease(unittest.TestCase):
    def test_live_and_rollback(self):
        def previous(path):
            return path.encode()
        def current(path):
            return b'new'+previous(path)
        old = manifest(previous, 'old')
        new = manifest(current, 'new')

        def status(expected, live, read):
            def fetch(url):
                path = url.split('?')[0]
                if path == MARKER:
                    return json.dumps(live).encode()
                return read(path)
            return verify('', expected, fetch, lambda _: None)

        self.assertEqual(status(new, new, current), 0)
        self.assertEqual(status(new, old, previous), 1)
        self.assertEqual(status(new, new, previous), 2)
        self.assertEqual(status(new, new, lambda _: None), 2)
        self.assertEqual(status(old, old, previous), 0)

        def offline(_):
            raise TimeoutError()
        self.assertEqual(status(new, new, offline), 1)


if __name__ == '__main__':
    unittest.main()
