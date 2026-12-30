"""Read-only release check. Never modifies the launcher, starts the app or approves a build."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import urllib.request
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[1]
BUILDS = json.loads((ROOT / 'windows/builds.json').read_text())
FILES = {'app': 'app/ChatGPT.exe', 'node': 'app/resources/cua_node/bin/node.exe',
         'webview': 'app/resources/webview.asar'}
PUBLISHER = 'CN=50BDFD77-8903-4850-9FFE-6E8522F64D5B'


def verify(path, expected):
    if not re.fullmatch('[a-fA-F0-9]{64}', expected):
        raise SystemExit('Supply the exact SHA256 from WinGet.')
    with path.open('rb') as stream:
        sha = hashlib.sha256()
        for block in iter(lambda: stream.read(1048576), b''):
            sha.update(block)
    if sha.hexdigest() != expected.lower():
        raise SystemExit('MSIX checksum mismatch')
    command = """
    $s=Get-AuthenticodeSignature -LiteralPath $env:CP_REVIEW_MSIX
    if ($s.Status -ne 'Valid' -or $s.SignerCertificate.Issuer -notlike 'CN=Microsoft Marketplace CA *') {exit 1}
    $s.SignerCertificate.Subject
    """
    shell = Path(os.environ['SystemRoot']) / 'System32/WindowsPowerShell/v1.0/powershell.exe'
    env = {k:v for k,v in os.environ.items() if k.upper() != 'PSMODULEPATH'}
    result = subprocess.run([str(shell), '-NoProfile', '-NonInteractive', '-Command', command],
                            env={**env, 'CP_REVIEW_MSIX': str(path.resolve())},
                            capture_output=True, text=True)
    if result.returncode or result.stdout.strip() != PUBLISHER:
        raise SystemExit('Unverified Marketplace signature or publisher')
    print('MSIX checksum and Marketplace signature verified.')


def interfaces(data):
    # Exact byte windows from the reviewed factories. Never execute archived JavaScript.
    sizes = {'J3me': 130, 'iQ1J': 2925, 'nQsk': 272, 'YT6X': 2239, 'ZG9f': 53746}
    source = (ROOT / 'windows/bindings.mjs').read_text()
    bindings = dict(re.findall(r"(\w+):'([a-f0-9]{64})'", source))
    if sizes.keys() != bindings.keys():
        raise SystemExit('Review binding list')
    length = int.from_bytes(data[12:16], 'little')
    if not 0 < length < 16_777_216:
        raise SystemExit('Unexpected archive header')
    files = json.loads(data[16:16+length])['files']['webview']['files']['assets']['files']
    loaders = [name for name in files if re.fullmatch(r'348410\.[a-f0-9]+\.js', name)]
    print('Loader candidates:', loaders)
    ok = len(loaders) == 1
    for key, size in sizes.items():
        count = 0
        for prefix, skip in [(key+'(', 0), (key+':(function(', len(key)+2)]:
            for match in re.finditer(re.escape(prefix.encode()), data):
                start = match.start()+skip
                count += hashlib.sha256(data[start:start+size]).hexdigest() == bindings[key]
        print(key, 'exact factory matches:', count)
        ok &= count == 1
    return ok


def inspect(path):
    with zipfile.ZipFile(path) as package:
        xml = ET.fromstring(package.read('AppxManifest.xml'))
        identity = xml.find('{*}Identity')
        if (identity.get('Name'), identity.get('ProcessorArchitecture'), identity.get('Publisher')) != (
                'OpenAI.Codex', 'x64', PUBLISHER):
            raise SystemExit('Unexpected product, architecture or publisher')
        apps = [a for a in xml.findall('./{*}Applications/{*}Application') if a.get('Id') == 'App']
        if len(apps) != 1 or apps[0].get('Executable','').replace(chr(92), '/') != FILES['app'] or (
                apps[0].get('EntryPoint') != 'Windows.FullTrustApplication'):
            raise SystemExit('Changed activation target')
        version = identity.get('Version')
        print('MSIX version:', version)
        hashes = {}
        for key, name in FILES.items():
            data = package.read(name)
            hashes[key] = hashlib.sha256(data).hexdigest().upper()
            same = [v for v, entry in BUILDS.items() if entry[key] == hashes[key]]
            print(name, 'matches', same or 'no reviewed version', hashes[key])
            if key == "webview":
                stable = interfaces(data)
        if stable and version not in BUILDS:
            print('Delivery functions match. Package review still required.')
        return stable and BUILDS.get(version) == hashes


def catalog(market):
    if not re.fullmatch('[A-Z]{2}', market):
        raise SystemExit('Supply a two-letter market')
    url = 'https://displaycatalog.mp.microsoft.com/v7.0/products/9PLM9XGG6VKS?market=' + market + '&languages=en-us'
    with urllib.request.urlopen(url, timeout=15) as response:
        product = json.load(response)['Product']
    names = {pkg.get('PackageFullName', '') for entry in product['DisplaySkuAvailabilities']
             for pkg in entry['Sku']['Properties'].get('Packages', [])}
    versions = {m[1] for name in names if (m := re.fullmatch(r'OpenAI\.Codex_([0-9.]+)_x64__2p2nqsd0c76g0', name))}
    if not versions:
        raise SystemExit('Unknown catalog response. Verify manually.')
    print(market, 'Store x64 catalog:', sorted(versions))
    return versions <= BUILDS.keys()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--msix', type=Path, help='Local official Windows x64 package')
    parser.add_argument('--sha256', help='Expected package digest from WinGet')
    parser.add_argument('--market', default='US')
    args = parser.parse_args()
    print('Reviewed x64 versions:', sorted(BUILDS))
    if args.msix:
        if not args.sha256:
            parser.error('Pass --sha256 with the WinGet installer checksum')
        verify(args.msix, args.sha256)
        matches = inspect(args.msix)
    elif args.sha256:
        parser.error('Missing --msix')
    else:
        matches = catalog(args.market.upper())
    if not matches:
        raise SystemExit('Review needed. Keep the launcher checks in place.')
    print('Selected checks passed. Account, live compatibility and display remain untested.')
