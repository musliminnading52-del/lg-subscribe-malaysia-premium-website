"""Turn `PREVIEW=1 npm run build` output into preview/ (the preview host rejects names starting with '_')."""
import shutil, pathlib
src, dst = pathlib.Path('out'), pathlib.Path('preview')
shutil.rmtree(dst, ignore_errors=True)
dst.mkdir()
shutil.copytree(src / 'img', dst / 'img')
shutil.copytree(src / '_next' / 'static', dst / 'n' / 'static')
shutil.copy(src / 'index.html', dst / 'index.html')
for f in sorted(dst.rglob('*'), reverse=True):
    if f.name.startswith('_'):
        f.rename(f.with_name('m' + f.name))
for f in dst.rglob('*'):
    if f.suffix in ('.html', '.js', '.css'):
        s = f.read_text()
        for a, b in [('_next/', 'n/'), ('_buildManifest', 'm_buildManifest'), ('_ssgManifest', 'm_ssgManifest'), ('_clientMiddlewareManifest', 'm_clientMiddlewareManifest')]:
            s = s.replace(a, b)
        f.write_text(s)
print(sum(1 for f in dst.rglob('*') if f.is_file()), 'files in preview/')
