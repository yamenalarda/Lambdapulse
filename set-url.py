#!/usr/bin/env python3
"""Replace the placeholders with your real GitHub user / repository name.
Usage:  python3 tools/set-url.py YOUR_GITHUB_USER [REPO_NAME]
Edit by hand instead if you use a custom domain."""
import sys,pathlib
if len(sys.argv)<2:sys.exit(__doc__)
user=sys.argv[1];repo=sys.argv[2] if len(sys.argv)>2 else 'video-pulse-lab'
root=pathlib.Path(__file__).resolve().parent.parent;n=0
for f in['index.html','404.html','robots.txt','sitemap.xml','manifest.webmanifest','README.md']:
    p=root/f;t=p.read_text(encoding='utf-8');u=t.replace('YOUR-USERNAME',user).replace('video-pulse-lab',repo)
    if u!=t:p.write_text(u,encoding='utf-8');n+=1
print('updated',n,'files ->',f'https://{user}.github.io/{repo}/')
