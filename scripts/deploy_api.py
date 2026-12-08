#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""通过 GitHub REST API 把 dist/ 发布到 gh-pages（不需要 git push，适合 github.com:443 被墙的环境）。

用法：
    GH_TOKEN=xxx python scripts/deploy_api.py
"""
import base64
import json
import os
import sys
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
        with urllib.request.urlopen(req, data, timeout=60) as r:
            return r.status, json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        try:
            return e.code, json.loads(body)
        except Exception:
            return e.code, {"raw": body[:400]}


def collect(dist):
    """返回 [(repo_path, local_path)]，跳过隐藏目录以外的一切都上传。"""
    out = []
    for base, _dirs, files in os.walk(dist):
        for f in files:
            full = os.path.join(base, f)
            rel = os.path.relpath(full, dist).replace("\\", "/")
            out.append((rel, full))
    out.sort()
    return out


def main():
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if not token:
        raise SystemExit("缺少 GH_TOKEN 环境变量")
    dist = os.path.join(ROOT, "dist")
    if not os.path.isdir(dist):
        raise SystemExit("dist/ 不存在，先跑 build")
    files = collect(dist)
    print("[..] 待上传 %d 个文件" % len(files))

    # 1) 仓库
    st, info = api("/repos/%s/%s" % (OWNER, REPO), token)
    if st == 404:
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

    # 1.5) 空仓库无法直接用 Git Data API，先用 Contents API 建一个初始 README 提交
    st, branches = api("/repos/%s/%s/branches" % (OWNER, REPO), token)
    if st == 200 and len(branches) == 0:
        print("[..] 空仓库，先初始化 README 提交")
        st, _res = api("/repos/%s/%s/contents/README.md" % (OWNER, REPO), token, "PUT", {
            "message": "init: 泡面牌",
            "content": base64.b64encode(
                "# 泡面牌\n\nBalatro-like 浏览器卡牌 Roguelike。线上版本由 gh-pages 分支发布。\n"
                .encode("utf-8")
            ).decode(),
            "branch": "main",
        })
        if st not in (200, 201):
            raise SystemExit("初始化仓库失败：%s %s" % (st, _res))
        print("[OK] 已初始化 main 分支")

    # 2) 现有分支 → 父提交与 base tree
    parent_sha = None
    base_tree = None
    st, ref = api("/repos/%s/%s/git/ref/heads/%s" % (OWNER, REPO, BRANCH), token)
    if st == 200:
        parent_sha = ref["object"]["sha"]
        st, commit = api("/repos/%s/%s/git/commits/%s" % (OWNER, REPO, parent_sha), token)
        if st == 200:
            base_tree = commit["tree"]["sha"]
        print("[OK] 已有 %s 分支，增量更新（父提交 %s）" % (BRANCH, parent_sha[:7]))

    # 3) 逐文件建 blob + tree
    tree = []
    for rel, full in files:
        with open(full, "rb") as f:
            raw = f.read()
        st, blob = api("/repos/%s/%s/git/blobs" % (OWNER, REPO), token, "POST", {
            "content": base64.b64encode(raw).decode(),
            "encoding": "base64",
        })
        if st not in (200, 201):
            raise SystemExit("建 blob 失败 %s：%s %s" % (rel, st, blob))
        tree.append({"path": rel, "mode": "100644", "type": "blob", "sha": blob["sha"]})
        print("   +", rel, "%.1f KB" % (len(raw) / 1024))
    if not any(t["path"] == ".nojekyll" for t in tree):
        st, blob = api("/repos/%s/%s/git/blobs" % (OWNER, REPO), token, "POST", {
            "content": "", "encoding": "utf-8",
        })
        if st in (200, 201):
            tree.append({"path": ".nojekyll", "mode": "100644", "type": "blob", "sha": blob["sha"]})

    payload = {"tree": tree}
    if base_tree:
        payload["base_tree"] = base_tree
    st, new_tree = api("/repos/%s/%s/git/trees" % (OWNER, REPO), token, "POST", payload)
    if st not in (200, 201):
        raise SystemExit("建 tree 失败：%s %s" % (st, new_tree))
    print("[OK] tree", new_tree["sha"][:7])

    # 4) 提交
    commit_payload = {
        "message": "deploy: 泡面牌 %s" % __import__("datetime").datetime.now().strftime("%Y-%m-%d %H:%M"),
        "tree": new_tree["sha"],
    }
    if parent_sha:
        commit_payload["parents"] = [parent_sha]
    st, commit = api("/repos/%s/%s/git/commits" % (OWNER, REPO), token, "POST", commit_payload)
    if st not in (200, 201):
        raise SystemExit("提交失败：%s %s" % (st, commit))
    print("[OK] commit", commit["sha"][:7])

    # 5) 更新/创建分支
    if parent_sha:
        st, res = api("/repos/%s/%s/git/refs/heads/%s" % (OWNER, REPO, BRANCH), token, "PATCH", {
            "sha": commit["sha"], "force": True,
        })
    else:
        st, res = api("/repos/%s/%s/git/refs" % (OWNER, REPO), token, "POST", {
            "ref": "refs/heads/%s" % BRANCH, "sha": commit["sha"],
        })
    if st not in (200, 201):
        raise SystemExit("更新分支失败：%s %s" % (st, res))
    print("[OK] 分支 %s → %s" % (BRANCH, commit["sha"][:7]))

    # 6) 打开 Pages
    st, pages = api("/repos/%s/%s/pages" % (OWNER, REPO), token)
    if st == 404:
        st, pages = api("/repos/%s/%s/pages" % (OWNER, REPO), token, "POST", {
            "source": {"branch": BRANCH, "path": "/"},
            "build_type": "legacy",
        })
        print("[OK] Pages 已开启" if st in (200, 201) else "[!] 开启 Pages 失败：%s %s" % (st, pages))
    else:
        st2, pages2 = api("/repos/%s/%s/pages" % (OWNER, REPO), token, "PUT", {
            "source": {"branch": BRANCH, "path": "/"},
            "build_type": "legacy",
        })
        print("[OK] Pages 配置已更新")

    st, pages = api("/repos/%s/%s/pages" % (OWNER, REPO), token)
    if st == 200:
        print("URL:", pages.get("html_url"))
        print("状态:", pages.get("status"), pages.get("build_type", ""))
    st, builds = api("/repos/%s/%s/pages/builds/latest" % (OWNER, REPO), token)
    if st == 200:
        print("最新构建:", builds.get("status"), builds.get("created_at"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
