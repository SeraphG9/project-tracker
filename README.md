# project-tracker

プロジェクトの見通しを持つためのダッシュボード（フロントエンド）。
GitHub Pagesで公開し、APIは `https://sitenkessya.com/api/project-tracker` を呼ぶ。

## 使い方

サークル識別子をURLに含めて開く。

- ふれんずいろ: `?circle=542689951549095957`
- 甘夏: `?circle=956173527097172058`
- サモナーズカルテット: `?circle=1560603078510780446`
- 英語表示: `&lang=en` を追加

未ログイン時は「Discordログインするとあなた専用のダッシュボードが表示されます」と表示される。
ログイン後は本人の次の一歩・担当チケット・返事待ちを初期表示し、全体ビューにも切り替えられる。

## 構成

- `index.html` / `app.js` — ビルド不要の静的SPA。リポジトリ直下に置き、GitHub Pages（mainブランチ直下）で配信する
- API・DB・秘密情報はこのリポジトリに含めない。APIはMochahost側でホストする

## 更新手順

ローカルの作業コピー `~/workspace/project-tracker/` を編集してpushする。

```bash
cd ~/workspace/project-tracker
# index.html / app.js を編集
git add index.html app.js README.md
git commit -m "Update frontend"
git push
```

push後、GitHub Pagesへ自動反映される（反映まで少し時間がかかる場合がある）。
