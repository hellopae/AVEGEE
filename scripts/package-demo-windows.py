#!/usr/bin/env python3
"""Package the current worktree's demo-assets.json for Windows x64 (Python 3.11+)."""
import argparse
import hashlib
import json
import re
import shutil
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
TOOL_DIR = ROOT/'scripts/demo-windows'
MANIFEST = ROOT/'demo-assets.json'
ELECTRON_VERSION = '45.6.1'
RUNTIME_ARCHIVE = f'electron-v{ELECTRON_VERSION}-win32-x64.zip'
FONT_WEIGHTS = {
    'IBM Plex Sans Thai': ('IBMPlexSansThai', {'Regular': 400, 'Medium': 500, 'SemiBold': 600, 'Bold': 700}),
    'Trirong': ('Trirong', {'SemiBold': 600, 'Bold': 700}),
}

def sha256(path):
    with path.open('rb') as file:
        return hashlib.file_digest(file, 'sha256').hexdigest()

def verify(downloads):
    expected = next(
        line.split()[0] for line in (downloads/'SHASUMS256.txt').read_text().splitlines()
        if line.split()[-1].lstrip('*') == RUNTIME_ARCHIVE
    )
    if sha256(downloads/RUNTIME_ARCHIVE) != expected:
        raise SystemExit('Electron archive checksum mismatch')
    for line in (TOOL_DIR/'fonts.sha256').read_text().splitlines():
        digest, filename = line.split(maxsplit=1)
        if sha256(downloads/'fonts'/filename) != digest:
            raise SystemExit(f'Font checksum mismatch: {filename}')
    return expected

def desktop_html(game, build_id):
    index = game/'index.html'
    html = index.read_text(encoding='utf-8')
    html, count = re.subn(r'^<link [^\n]*https://fonts\.(?:googleapis|gstatic)\.com[^\n]*>\n', '', html, flags=re.M)
    if count != 3:
        raise ValueError(f'Expected three remote font tags, found {count}')
    html, count = re.subn(r'^<script type="module" src="src/version-check\.js[^"]*"></script>\n?', '', html, flags=re.M)
    if count != 1:
        raise ValueError('Expected the Pages deployment-check script')
    html = html.replace('</head>', '<link rel="stylesheet" href="fonts/offline-fonts.css">\n</head>', 1)
    html = html.replace('content="__BUILD_ID__"', f'content="{build_id[:8]}"', 1)
    if '__BUILD_ID__' in html or 'href="fonts/offline-fonts.css"' not in html:
        raise ValueError('Desktop HTML setup failed')
    html, count = re.subn(r'<title>[^<]*</title>', '<title>AVEGEE Demo</title>', html)
    if count != 1:
        raise ValueError('Expected one window title')
    index.write_text(html, encoding='utf-8')

def include_fonts(game, downloads):
    fonts = game/'fonts'
    fonts.mkdir()
    css = []
    for family, (prefix, weights) in FONT_WEIGHTS.items():
        shutil.copy2(downloads/'fonts'/f'OFL-{prefix}.txt', fonts)
        for name, weight in weights.items():
            filename = f'{prefix}-{name}.ttf'
            shutil.copy2(downloads/'fonts'/filename, fonts)
            css.append(
                f'@font-face {{ font-family: "{family}"; font-style: normal; font-weight: {weight}; '
                f'font-display: swap; src: url("{filename}") format("truetype"); }}'
            )
    (fonts/'offline-fonts.css').write_text('\n'.join(css)+'\n')


def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')


def install_game(game, downloads):
    manifest = json.loads(MANIFEST.read_text(encoding='utf-8'))
    files = manifest['files']
    catalog = manifest['catalog']
    if manifest['target'] != 'demo' or set(catalog['zones']) != {'th'}:
        raise ValueError('Expected a Thai-zone demo manifest')
    required = {'index.html', 'src/build-target.js', 'img/preload-catalog.json',
                *catalog['shared'], *catalog['zones']['th']}
    if not required.issubset(files) or len(set(p.casefold() for p in files)) != len(files):
        raise ValueError('Incomplete or duplicate manifest entries')
    for name in files:
        source = ROOT/name
        if (not re.fullmatch(r'index\.html|(?:src|img|audio)/[^\\:]+', name)
                or {'', '.', '..'}.intersection(name.split('/'))
                or not source.resolve().is_relative_to(ROOT) or not source.is_file()):
            raise ValueError(f'Invalid demo path: {name}')
        target = game/name
        target.parent.mkdir(parents=True, exist_ok=True)
        if name == 'img/preload-catalog.json':
            write_json(target, catalog)
        else:
            shutil.copyfile(source, target)

    build = game/'src/build-target.js'
    code = build.read_text(encoding='utf-8')
    marker = "const PACKAGED_TARGET = 'full';"
    if code.count(marker) != 1:
        raise ValueError('Cannot stamp demo build target')
    build.write_text(code.replace(marker, "const PACKAGED_TARGET = 'demo';"), encoding='utf-8')
    desktop_html(game, sha256(MANIFEST))
    include_fonts(game, downloads)


def size(folder):
    return sum(p.stat().st_size for p in folder.rglob('*') if p.is_file())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--downloads', type=Path, default=Path.home()/'agapae-work/.win-build-cache')
    parser.add_argument('--output', required=True, type=Path, help='New directory for folder, ZIP and Thai instructions')
    args = parser.parse_args()
    runtime_hash = verify(args.downloads)
    args.output.mkdir(parents=True)
    folder = args.output/'AVEGEE-Demo-windows-x64'
    with ZipFile(args.downloads/RUNTIME_ARCHIVE) as runtime:
        runtime.extractall(folder)
    (folder/'electron.exe').rename(folder/'AVEGEE Demo.exe')
    (folder/'resources/default_app.asar').unlink()
    app = folder/'resources/app'
    app.mkdir()
    shutil.copyfile(TOOL_DIR/'main.cjs', app/'main.cjs')
    write_json(app/'package.json', {
        'name':'avegee-demo', 'productName':'AVEGEE Demo', 'version':'0.1.0',
        'private':True, 'main':'main.cjs',
    })
    write_json(app/'build-info.json', {
        'target':'demo', 'manifestSha256':sha256(MANIFEST), 'electron':ELECTRON_VERSION,
        'runtimeSha256':runtime_hash, 'platform':'win32', 'architecture':'x64',
    })
    game = app/'game'
    install_game(game, args.downloads)
    archive = args.output/(folder.name+'.zip')
    with ZipFile(archive, 'x', compression=ZIP_DEFLATED, compresslevel=1) as zipfile:
        for path in sorted(folder.rglob('*')):
            if path.is_file():
                zipfile.write(path, path.relative_to(args.output))
    digest = sha256(archive)
    content, installed, compressed = size(game), size(folder), archive.stat().st_size
    print(f'Game {content:,} bytes, installed {installed:,} bytes, ZIP {compressed:,} bytes')
    print(f'{digest}  {archive}')
    (args.output/'อ่านก่อน.md').write_text(f"""# AVEGEE Demo สำหรับทดสอบบน Windows 64 บิต

ชุดออฟไลน์ Electron {ELECTRON_VERSION} ขนาดไฟล์ ZIP {compressed:,} ไบต์
หลังแตกไฟล์ใช้พื้นที่ {installed:,} ไบต์ รวมเนื้อหาเกม {content:,} ไบต์

## วิธีเปิด

1. คัดลอก {archive.name} ไปยัง PC แล้วตรวจไฟล์ด้วยคำสั่ง
   ‘certutil -hashfile {archive.name} SHA256’
   ค่าที่ต้องตรงกันคือ ‘{digest}’
2. เลือก Extract All ให้ครบทั้งโฟลเดอร์ จากนั้นปิดอินเทอร์เน็ต
3. เปิด {folder.name} แล้วดับเบิลคลิก AVEGEE Demo.exe เก็บไฟล์ทั้งหมดไว้ด้วยกัน
4. ชุดทดสอบยังไม่ได้เซ็นชื่อ หาก SmartScreen เตือน ให้ตรวจสอบที่มาและค่า SHA-256 ก่อนเปิด
5. เซฟแยกในโปรไฟล์ AVEGEE Demo หากต้องการเริ่มใหม่ให้เลือกช่องว่าง

## รายการทดสอบ

- [ ] เปิดได้ขณะออฟไลน์ วิดีโอและเสียงทำงาน กดข้ามได้
- [ ] ไทยและอังกฤษอ่านได้ ลองปรับขนาดหน้าต่าง
- [ ] เริ่ม SLOT 1 ดูบทนำ เปิดศาล รับเรือ แล้วสร้างกระทะทองแดง
- [ ] สอบคดี ตัดสิน นำส่งวิญญาณ เข้าสถานี แล้วไปชายแดน
- [ ] ปิดกลางศึก เปิดใหม่จากช่องเดิม กดสู้ใหม่ได้
- [ ] ผ่านระลอก 1/1 ชนะทัณฑสูรด้วยท่าประสาน ดูฉากกุมภัณฑ์จนถึงหน้าจบเดโม
- [ ] ลองเล่นซ้ำ ตรวจภาพหาย จอดำ หรือเสียงขาด

หากพบปัญหา โปรดจดขั้นตอน ช่องเซฟ รุ่น Windows, CPU, GPU, RAM และความละเอียดจอ พร้อมภาพหน้าจอและข้อความผิดพลาด
""", encoding='utf-8')


if __name__ == '__main__':
    main()
