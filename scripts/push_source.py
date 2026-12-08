#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""把源码发布到 GitHub 仓库 main 分支（走 REST API，github.com:443 不通也能用）。

用法：
    GH_TOKEN=xxx python scripts/push_source.py
"""
import base64
import json
import os
import sys
import urllib.error
import urllib.request

OWNER = "MinthaZhang"
REPO = "PaomianPoke"
BRANCH = "main"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

INCLUDE_DIRS = ["src", "scripts", "public"]
INCLUDE_FILES = [
    "README.md", ".gitignore", "index.html", "package.json", "pnpm-lock.yaml",
    "tsconfig.json", "vite.config.ts", "tailwind.config.js", "postcss.config.js",
    "cards_design.xlsx",
]
SKIP_NAMES = {".DS_Store", "Thumbs.db"}
SKIP_EXT = {".pyc"}


def api(path, token, method="GET", payload=None):
    req = urllib.request.Request("https://api.github.com" + path, method=method)
    req.add_header("Authorization", "token " + token)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("User-Agent", "paomianpoke-deploy")
    data = None
    if payload is not None:
        data = json.dumps(payload).encode()
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, data, timeout=60) as r:
            return r.status, json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        try:
            return e.code, json.loads(body)
        except Exception:
            return e.code, {"raw": body[:300]}


def collect():
    files = []
    for d in INCLUDE_DIRS:
        base = os.path.join(ROOT, d)
        for cur, dirs, names in os.walk(base):
            dirs[:] = [x for x in dirs if x not in ("__pycache__", "node_modules")]
            for n in names:
                if n in SKIP_NAMES or os.path.splitext(n)[1] in SKIP_EXT:
                    continue
                full = os.path.join(cur, n)
                rel = os.path.relpath(full, ROOT).replace("\\", "/")
                files.append((rel, full))
    for f in INCLUDE_FILES:
        full = os.path.join(ROOT, f)
        if os.path.isfile(full):
            files.append((f, full))
    files.sort()
    return files


def main():
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if not token:
        raise SystemExit("缺少 GH_TOKEN 环境变量")
    files = collect()
    total = sum(os.path.getsize(f) for _r, f in files)
    print("[..] %d 个文件，共 %.1f KB" % (len(files), total / 1024))

    # 现有 main 头
    parent = None
    base_tree = None
    st, ref = api("/repos/%s/%s/git/ref/heads/%s" % (OWNER, REPO, BRANCH), token)
    if st == 200:
        parent = ref["object"]["sha"]
        st, commit = api("/repos/%s/%s/git/commits/%s" % (OWNER, REPO, parent), token)
        if st == 200:
            base_tree = commit["tree"]["sha"]

    tree = []
    for rel, full in files:
        with open(full, "rb") as f:
            raw = f.read()
        st, blob = api("/repos/%s/%s/git/blobs" % (OWNER, REPO), token, "POST", {
            "content": base64.b64encode(raw).decode(),
            "encoding": "base64",
        })
        if st not in (200, 201):
            raise SystemExit("blob 失败 %s：%s %s" % (rel, st, blob))
        tree.append({"path": rel, "mode": "100644", "type": "blob", "sha": blob["sha"]})
        print("   +", rel)

    payload = {"tree": tree}
    if base_tree:
        payload["base_tree"] = base_tree
    st, new_tree = api("/repos/%s/%s/git/trees" % (OWNER, REPO), token, "POST", payload)
    if st not in (200, 201):
        raise SystemExit("tree 失败：%s %s" % (st, new_tree))

    commit_payload = {
        "message": "chore: 同步源码 %s" % __import__("datetime").datetime.now().strftime("%Y-%m-%d %H:%M"),
        "tree": new_tree["sha"],
    }
    if parent:
        commit_payload["parents"] = [parent]
    st, commit = api("/repos/%s/%s/git/commits" % (OWNER, REPO), token, "POST", commit_payload)
    if st not in (200, 201):
        raise SystemExit("commit 失败：%s %s" % (st, commit))

    if parent:
        st, res = api("/repos/%s/%s/git/refs/heads/%s" % (OWNER, REPO, BRANCH), token, "PATCH", {
            "sha": commit["sha"], "force": True,
        })
    else:
        st, res = api("/repos/%s/%s/git/refs" % (OWNER, REPO), token, "POST", {
            "ref": "refs/heads/%s" % BRANCH, "sha": commit["sha"],
        })
    if st not in (200, 201):
        raise SystemExit("分支更新失败：%s %s" % (st, res))
    print("[OK] main →", commit["sha"][:7])
    return 0


if __name__ == "__main__":
    sys.exit(main())
