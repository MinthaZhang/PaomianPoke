#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""把 dist/ 发布到 GitHub Pages（gh-pages 分支），并开启 Pages。

用法：
    python scripts/deploy_pages.py                # 用环境变量 GH_TOKEN 或内置读到 token
    GH_TOKEN=xxx python scripts/deploy_pages.py

会自动：建仓库（如果不存在）→ 提交 dist 到 gh-pages → 打开 Pages。
"""
import json
import os
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request

OWNER = "MinthaZhang"
REPO = "PaomianPoke"
BRANCH = "gh-pages"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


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
        with urllib.request.urlopen(req, data, timeout=45) as r:
            return r.status, json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        try:
            return e.code, json.loads(body)
        except Exception:
            return e.code, {"raw": body[:400]}


def git(*args, cwd, token=None):
    cmd = ["git"] + list(args)
    env = dict(os.environ)
    env.setdefault("GIT_TERMINAL_PROMPT", "0")
    p = subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if p.returncode != 0:
        raise SystemExit("git %s 失败：\n%s\n%s" % (" ".join(args), p.stdout, p.stderr))
    return p.stdout


def main():
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if not token:
        raise SystemExit("缺少 GH_TOKEN 环境变量")

    dist = os.path.join(ROOT, "dist")
    if not os.path.isdir(dist):
        raise SystemExit("dist/ 不存在，先跑 build")

    # 1) 仓库存在吗
    st, info = api("/repos/%s/%s" % (OWNER, REPO), token)
    if st == 404:
        print("[..] 创建仓库 %s/%s" % (OWNER, REPO))
        st, info = api("/user/repos", token, "POST", {
            "name": REPO,
            "description": "泡面牌 · Balatro-like browser card roguelike (React + Vite)",
            "homepage": "https://%s.github.io/%s/" % (OWNER.lower(), REPO),
            "private": False,
            "has_issues": True,
            "has_wiki": False,
            "auto_init": False,
        })
        if st not in (200, 201):
            raise SystemExit("创建仓库失败：%s %s" % (st, info))
        print("[OK] 仓库已创建")
    elif st != 200:
        raise SystemExit("查询仓库失败：%s %s" % (st, info))
    else:
        print("[OK] 仓库已存在")

    # 2) 把 dist 提交到 gh-pages（用临时 git 目录，避免污染项目仓库）
    with tempfile.TemporaryDirectory() as tmp:
        git("init", "-q", cwd=tmp)
        git("checkout", "-q", "-b", BRANCH, cwd=tmp)
        git("config", "user.name", OWNER, cwd=tmp)
        git("config", "user.email", "%s@users.noreply.github.com" % OWNER, cwd=tmp)
        # 拷贝 dist 内容
        import shutil
        for item in os.listdir(dist):
            src = os.path.join(dist, item)
            dst = os.path.join(tmp, item)
            if os.path.isdir(src):
                shutil.copytree(src, dst)
            else:
                shutil.copy2(src, dst)
        with open(os.path.join(tmp, ".nojekyll"), "w", encoding="utf-8") as f:
            f.write("")
        git("add", "-A", cwd=tmp)
        git("commit", "-q", "-m", "deploy: 泡面牌 %s" % __import__("datetime").datetime.now().strftime("%Y-%m-%d %H:%M"), cwd=tmp)
        remote = "https://%s:%s@github.com/%s/%s.git" % (OWNER, token, OWNER, REPO)
        print("[..] 推送到 %s" % BRANCH)
        git("push", "-q", "-f", remote, "HEAD:%s" % BRANCH, cwd=tmp)
    print("[OK] 已推送 gh-pages")

    # 3) 打开 Pages
    st, pages = api("/repos/%s/%s/pages" % (OWNER, REPO), token)
    if st == 404:
        st, pages = api("/repos/%s/%s/pages" % (OWNER, REPO), token, "POST", {
            "source": {"branch": BRANCH, "path": "/"},
        })
        if st in (200, 201):
            print("[OK] Pages 已开启：%s" % pages.get("html_url", ""))
        else:
            print("[!] 开启 Pages 失败：%s %s" % (st, pages))
    else:
        st2, pages2 = api("/repos/%s/%s/pages" % (OWNER, REPO), token, "PUT", {
            "source": {"branch": BRANCH, "path": "/"},
        })
        print("[OK] Pages 已更新：%s" % (pages2.get("html_url") or pages.get("html_url") or ""))

    st, pages = api("/repos/%s/%s/pages" % (OWNER, REPO), token)
    if st == 200:
        print("URL:", pages.get("html_url"))
        print("状态:", pages.get("status"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
