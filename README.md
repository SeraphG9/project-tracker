# project-tracker

プロジェクトの見通しを持つためのダッシュボード（フロントエンド）。
GitHub Pagesで公開し、APIは `https://sitenkessya.com/api/project-tracker` を呼ぶ。

## 使い方

サークル識別子をURLに含めて開く。

- ふれんずいろ: `?circle=542689951549095957`
- 甘夏: `?circle=956173527097172058`
- サモナーズカルテット: `?circle=1560603078510780446`
- 英語表示: `&lang=en` を追加

サークル／個人は一段上のタブ「チームの状態」「自分の作業」で分け、それぞれボード／タイムライン／作業一覧を持つ（チーム側はメンバー・チームで相談も）。
未ログイン時は「Discordログインすると「自分の作業」が表示されます」と表示される。初期表示はチームの状態のボード。
担当依頼中はボード左端列で、全部に「完了」ボタンがある。対応するチケットが作られたら自動で完了状態になる。
リマインドはBot側の仕事で、このページには出さない。内部メモも書かない（列挙のみ）。
けものフレンズとらべるのメンバー一覧は「とらべる制作チーム」ロール保持者だけに絞る。
ユーザー識別はDiscordユーザーIDのみを突き合わせる。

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

## デザイン方針（Unslop、2026-12-28）

参照: [How to de-slopify your designs](https://uxdesign.cc/how-to-de-slopify-your-designs-4c40c57c1dc9)

美学は「SaaSダッシュボード」ではなく「制作進行表（コールシート）」。
同人制作の進行表らしく、紙と墨と罫線で見通しを示す。

- 地は温かい紙色 `#faf8f3`、文字は墨色 `#1b1815`、罫線は `#ddd5c7`
- 朱色 `#bc3a24` は「遅れている／いま手を打つ」専用。意味のない色は使わない
- 藍色 `#2e4057` は通常の期間バーとリンクのみ
- 見出しは明朝（Hiragino Mincho / Yu Mincho / Georgia）、本文は
  Avenir Next 系サンセリフ、日付と件数は等幅
- 区切りはカードではなく罫線と余白。角丸・ピル型バッジ・
  アバター円・影は使わない。状態は色付きドット＋文字で示す
- 要約は4枚のカードではなく、罫線で区切った1行の数字
- フィルターはチップではなく下線タブ。メンバーは1行に名前を並べる
