"""Package the desktop edition from the shared game files and the official runtime."""
import argparse
import hashlib
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
DIGEST = '911cf1d9f6f0af55971f53a3e316b5c22706eaba6c54095f976446932c3cfd82'

def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Expected one occurrence of {old!r}')
    return text.replace(old, new)

def stage(source, dest):
    game = dest / 'game'
    game.mkdir(parents=True)
    for name in ('package.json','main.cjs','updater.cjs'):
        shutil.copy2(HERE / name, dest / name)
    for pattern in ('*.js','*.css','index.html','manifest.webmanifest'):
        for item in source.glob(pattern):
            shutil.copy2(item, game / item.name)
    shutil.copytree(source / 'assets', game / 'assets')
    shutil.copy2(HERE / 'desktop-gpu.js', game)
    html = (game / 'index.html').read_text(encoding='utf8')
    html = replace_once(html, 'src="windows/desktop-gpu.js?', 'src="desktop-gpu.js?')
    html = '\n'.join(line for line in html.split('\n') if 'class="past-game"' not in line)
    (game / 'index.html').write_text(html, encoding='utf8')
    write_manifest(source, dest)

def game_path(repo_path):
    """Same mapping as gamePath() in updater.cjs."""
    import re
    if repo_path == 'windows/desktop-gpu.js':
        return 'desktop-gpu.js'
    if repo_path in ('index.html', 'manifest.webmanifest') or re.fullmatch(r'[A-Za-z0-9_.-]+\.(js|css)', repo_path):
        return repo_path
    if re.fullmatch(r'assets/[A-Za-z0-9_.-]+\.(webp|woff2|png|ico)', repo_path):
        return repo_path
    return None

def write_manifest(source, dest):
    """Record which commit this installer holds, with git's own blob hashes, so the updater can tell what changed."""
    import json
    git = lambda *a: subprocess.run(['git','-C',str(source),*a],check=True,capture_output=True,text=True).stdout
    commit, date = git('log','-1','--format=%H%n%cI').split()
    files = {}
    for line in git('ls-tree','-r','HEAD').splitlines():
        meta, repo_path = line.split('\t',1)
        mode, kind, sha = meta.split()
        name = game_path(repo_path)
        if kind == 'blob' and name:
            files[name] = sha
    html = (dest / 'game/index.html').read_bytes()
    index_hash = hashlib.sha1(f'blob {len(html)}\0'.encode() + html).hexdigest()
    (dest / 'bundle.json').write_text(json.dumps({'commit':commit,'date':date,'files':files,'indexHash':index_hash}), encoding='utf8')

def nsis_path(path):
    return str(path).replace('$','$$').replace('"','$\\"')

def build(source, runtime, compiler, output):
    if hashlib.file_digest(runtime.open('rb'), 'sha256').hexdigest() != DIGEST:
        raise ValueError('Expected official Electron 45.7.0 Windows x64 ZIP')
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        temp = Path(folder)
        install = temp / 'install'
        with zipfile.ZipFile(runtime) as archive:
            archive.extractall(install)
        from exe_icon import embed_icon
        executable = (install / 'electron.exe').rename(install / 'FinnysField.exe')
        icon = install / 'FinnyLeaf-202.ico'
        shutil.copyfile(source / 'assets' / 'leaf.ico', icon)
        embed_icon(executable, icon)
        (install / 'resources/default_app.asar').unlink(missing_ok=True)
        stage(source, install / 'resources/app')
        # Delete only the files the installer owns. Saved games live under AppData/Roaming.
        paths = list(install.rglob('*'))
        deletes = []
        for p in sorted(paths,key=lambda p:len(p.parts),reverse=True):
            relative = str(p.relative_to(install)).replace('/','\\')
            deletes.append(f'{"RMDir" if p.is_dir() else "Delete"} "$INSTDIR\\{relative}"')
        script = (HERE / 'setup.nsi').read_text(encoding='utf8')
        for token, value in [('@@OUTPUT@@',nsis_path(output)),('@@ICON@@', nsis_path(source / 'assets' / 'leaf.ico')),('@@PAYLOAD@@',nsis_path(install / '*')),('@@DELETE@@','\n'.join(deletes))]:
            script=replace_once(script,token,value)
        nsi = temp / 'installer.nsi'
        nsi.write_text(script,encoding='utf-8-sig')
        subprocess.run([compiler,'-V2',str(nsi)],check=True)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('source',type=Path,help='Folder with game.js, index.html and assets/')
    p.add_argument('runtime',type=Path)
    p.add_argument('output',type=Path)
    p.add_argument('--makensis',default='makensis')
    args=p.parse_args()
    build(args.source.resolve(),args.runtime.resolve(),args.makensis,args.output.resolve())
