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
    for name in ('package.json','main.cjs'):
        shutil.copy2(HERE / name, dest / name)
    for pattern in ('*.js','*.css','index.html'):
        for item in source.glob(pattern):
            shutil.copy2(item, game / item.name)
    shutil.copytree(source / 'assets', game / 'assets')
    shutil.copy2(HERE / 'desktop-gpu.js', game)
    html = (game / 'index.html').read_text(encoding='utf8')
    html = replace_once(html, '<script src="game.js?', '<script src="desktop-gpu.js"></script><script src="game.js?')
    html = '\n'.join(line for line in html.split('\n') if 'class="past-game"' not in line)
    (game / 'index.html').write_text(html, encoding='utf8')
    js = (game / 'game.js').read_text(encoding='utf8')
    js = replace_once(js, "edgeBlur:'soft',perspective:true", "edgeBlur:'strong',perspective:true")
    js = replace_once(js, "value.edgeBlur:'soft'", "value.edgeBlur:'strong'")
    js = replace_once(js, '    adaptToMovement(p.last?interval:0,moving);', '')
    (game / 'game.js').write_text(js, encoding='utf8')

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
        (install / 'electron.exe').rename(install / 'FinnysField.exe')
        (install / 'resources/default_app.asar').unlink(missing_ok=True)
        stage(source, install / 'resources/app')
        # Delete only the files the installer owns. Saved games live under AppData/Roaming.
        paths = list(install.rglob('*'))
        deletes = []
        for p in sorted(paths,key=lambda p:len(p.parts),reverse=True):
            relative = str(p.relative_to(install)).replace('/','\\')
            deletes.append(f'{"RMDir" if p.is_dir() else "Delete"} "$INSTDIR\\{relative}"')
        script = (HERE / 'setup.nsi').read_text(encoding='utf8')
        for token, value in [('@@OUTPUT@@',nsis_path(output)),('@@PAYLOAD@@',nsis_path(install / '*')),('@@DELETE@@','\n'.join(deletes))]:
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
