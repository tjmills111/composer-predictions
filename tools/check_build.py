"""Read-only maintainer check. Never authorizes a build or starts the app."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import urllib.request
import xml.etree.ElementTree as ET
import zipfile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--msix', type=Path, help='Local official x64 MSIX to inspect without extracting or running it')
parser.add_argument('--market', default='US', help='Two-letter Microsoft Store market')
args = parser.parse_args()
script = (Path(__file__).resolve().parents[1] / 'windows/Manage.ps1').read_text()
version = re.search(r"app.Version -ne '([0-9.]+)'", script)[1]
print('Reviewed x64 version:', version)
if args.msix:
    # Run only on packages from the publisher after verifying the source checksum.
    with zipfile.ZipFile(args.msix) as z:
        identity = ET.fromstring(z.read('AppxManifest.xml')).find('{*}Identity')
        if identity.get('Name') != 'OpenAI.Codex' or identity.get('ProcessorArchitecture') != 'x64':
            raise SystemExit('Wrong product or architecture')
        actual = identity.get('Version')
        print('MSIX version:', actual)
        matches = actual == version
        for name in ('app/ChatGPT.exe', 'app/resources/cua_node/bin/node.exe', 'app/resources/webview.asar'):
            sha = hashlib.sha256()
            with z.open(name) as f:
                for chunk in iter(lambda: f.read(1048576), b''):
                    sha.update(chunk)
            same = sha.hexdigest().upper() in script
            matches &= same
            print(name, 'matches reviewed hash' if same else 'changed')
else:
    market = args.market.upper()
    if not re.fullmatch('[A-Z]{2}', market):
        parser.error('Supply a two-letter market')
    url = 'https://displaycatalog.mp.microsoft.com/v7.0/products/9PLM9XGG6VKS?market=' + market + '&languages=en-us'
    with urllib.request.urlopen(url, timeout=15) as response:
        product = json.load(response)['Product']
    names = {pkg.get('PackageFullName', '') for entry in product['DisplaySkuAvailabilities']
             for pkg in entry['Sku']['Properties'].get('Packages', [])}
    versions = {m[1] for name in names if (m := re.fullmatch(r'OpenAI\.Codex_([0-9.]+)_x64__2p2nqsd0c76g0', name))}
    if not versions:
        raise SystemExit('Unknown catalog response. Verify manually.')
    print(market, 'Store x64 catalog:', sorted(versions))
    matches = versions == {version}
if not matches:
    raise SystemExit('Review needed. Keep the launcher checks in place.')
print('Matched the selected checks only. Account, live compatibility and display remain untested.')
