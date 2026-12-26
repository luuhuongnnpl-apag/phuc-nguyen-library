"""Check bytes served by Pages. A timeout alone must never roll the site back."""
from hashlib import sha256
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import urlopen
import json
import os
import sys
import time

FILES = ('index.html', 'phong-thuc-hanh.html', 'hanh-trinh-nghe-luat-3d.html',
         'assets/pnl-city/account.js', 'assets/pnl-city/city.js', 'assets/pnl-city/practice.js',
         'assets/pnl-city/ha-quests.json', 'ccv-tap-su-01/dossiers.js')
MARKER = 'pnl-release.json'


def manifest(read, sha):
    return {'commit': sha, 'files': {p: sha256(read(p)).hexdigest() for p in FILES}}


def get(url):
    try:
        with urlopen(url, timeout=10) as response:
            return response.read()
    except HTTPError as error:
        if error.code == 404:
            return None
        raise


def verify(site, expected, fetch=get, pause=time.sleep):
    previous, streak = None, 0
    for attempt in range(6):
        if attempt:
            pause(15)
        suffix = '?pnl=' + expected['commit'][:12] + '-' + str(time.time_ns())
        try:
            marker = fetch(site + MARKER + suffix)
            if not marker or json.loads(marker) != expected:
                print('Chưa thấy đúng bản phát hành trên Pages')
                previous, streak = None, 0
                continue
            for path, digest in expected['files'].items():
                content = fetch(site + path + suffix)
                if content is None or sha256(content).hexdigest() != digest:
                    streak = streak + 1 if previous == path else 1
                    previous = path
                    print('Chưa khớp', path, streak)
                    break
            else:
                print('Đã xác minh', expected['commit'], len(expected['files']), 'tệp')
                return 0
        except (OSError, ValueError) as exc:
            print('Chưa xác minh được', type(exc).__name__)
            previous, streak = None, 0
    return 2 if streak >= 3 else 1


if __name__ == '__main__':
    if sys.argv[1] == 'build':
        data = manifest(lambda p: Path(p).read_bytes(), os.environ['GITHUB_SHA'])
        Path(MARKER).write_text(json.dumps(data) + '\n')
    else:
        sys.exit(verify(sys.argv[1].rstrip('/') + '/', json.loads(Path(sys.argv[2]).read_text())))
