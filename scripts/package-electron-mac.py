#!/usr/bin/env python3
"""Build a local macOS AVEGEE app from an exact Git revision."""

import argparse
import hashlib
import importlib.util
import json
import os
import platform
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = ROOT.parent / 'AGAPAE Agent/Output/Review/2026-12-05-steam-offline'
REMOTE = 'https://github.com/hellopae/AVEGEE.git'
VERSION = '45.6.1'


def run(*args):
    subprocess.run(args, check=True)


def commit_in(repo, ref):
    result = subprocess.run(
        ['git', '-C', str(repo), 'rev-parse', '--verify', f'{ref}^{{commit}}'],
        capture_output=True, text=True,
    )
    return result.stdout.strip() if result.returncode == 0 else None


def find_source(ref, repo, staging):
    for candidate in (repo, ROOT):
        if candidate and candidate.is_dir() and (commit := commit_in(candidate, ref)):
            return candidate, commit
    source = staging / 'source'
    run('git', 'init', '--quiet', str(source))
    run('git', '-C', str(source), 'fetch', '--quiet', '--depth=1', REMOTE, ref)
    return source, commit_in(source, 'FETCH_HEAD')


def download_runtime(staging, architecture):
    archive = f'electron-v{VERSION}-darwin-{architecture}.zip'
    base = f'https://github.com/electron/electron/releases/download/v{VERSION}'
    for filename in ('SHASUMS256.txt', archive):
        run('curl', '-fLsS', '--retry', '2', '-o', str(staging / filename), f'{base}/{filename}')
    checksums = [line.split(maxsplit=1) for line in (staging / 'SHASUMS256.txt').read_text().splitlines()]
    expected = dict((name.lstrip('*'), digest) for digest, name in checksums)[archive]
    with (staging / archive).open('rb') as handle:
        if hashlib.file_digest(handle, 'sha256').hexdigest() != expected:
            raise SystemExit('Electron archive checksum mismatch')
    run('ditto', '-x', '-k', str(staging / archive), str(staging))
    return staging / 'Electron.app', expected


def stamp_build_target(game, target):
    if target == 'full':
        return
    if target != 'demo':
        raise ValueError('BUILD_TARGET must be demo or full')
    path = game / 'src/build-target.js'
    source = path.read_text()
    marker = "const PACKAGED_TARGET = 'full';"
    if source.count(marker) != 1:
        raise ValueError('Missing or ambiguous build target in staged game')
    path.write_text(source.replace(marker, "const PACKAGED_TARGET = 'demo';"))


def build(args):
    if platform.system() != 'Darwin':
        raise SystemExit('This script requires macOS.')
    arm = subprocess.run(['sysctl', '-n', 'hw.optional.arm64'], capture_output=True, text=True)
    architecture = 'arm64' if arm.stdout.strip() == '1' else 'x64'
    build_tools = args.template / 'build-tools'
    fonts = args.template / 'content/windows-x64/resources/app/game/fonts'
    if not (fonts / 'offline-fonts.css').is_file() or not (build_tools / 'build-windows.py').is_file():
        raise SystemExit(f'The existing offline build template was not found at {args.template}')
    output = args.output.resolve()
    if output.exists():
        raise SystemExit(f'The output already exists: {output}')
    output.parent.mkdir(parents=True, exist_ok=True)
    spec = importlib.util.spec_from_file_location('avegee_packaging', build_tools / 'build-windows.py')
    packaging = importlib.util.module_from_spec(spec)
    sys.dont_write_bytecode = True
    spec.loader.exec_module(packaging)

    with TemporaryDirectory(prefix='.avegee-mac-', dir=output.parent) as temporary:
        staging = Path(temporary)
        repo, commit = find_source(args.ref, args.repo, staging)
        runtime, checksum = download_runtime(staging, architecture)
        resources = runtime / 'Contents/Resources'
        (resources / 'default_app.asar').unlink()
        desktop = resources / 'app'
        game = desktop / 'game'
        game.mkdir(parents=True)
        packaging.archive_git(repo, commit, game)
        packaging.desktop_html(game, commit)
        stamp_build_target(game, os.environ.get('BUILD_TARGET', 'full'))
        shutil.copytree(fonts, game / 'fonts')
        for filename in ('main.cjs', 'package.json'):
            shutil.copy2(build_tools / filename, desktop)
        (desktop / 'build-info.json').write_text(json.dumps({
            'gameCommit': commit, 'electron': VERSION, 'runtimeSha256': checksum,
            'platform': 'darwin', 'architecture': architecture,
        }, indent=2) + '\n')
        # The downloaded runtime may contain unsigned nested frameworks.
        run('codesign', '--force', '--deep', '--sign', '-', str(runtime))
        run('codesign', '--verify', '--deep', '--strict', str(runtime))
        runtime.rename(output)
    print(f'Built {commit[:8]} macOS {architecture}: {output}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--ref', required=True, help='Full SHA, branch, or tag to package')
    parser.add_argument('--repo', type=Path, help='Optional local checkout with the requested revision')
    parser.add_argument('--template', type=Path, default=TEMPLATE, help='Existing offline kit with launcher and fonts')
    parser.add_argument('--output', type=Path, required=True, help='New .app bundle path')
    build(parser.parse_args())
