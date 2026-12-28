# Bnder TaskManager（MVP）

複数サークルが独立運用できるプロジェクト管理Webアプリ。チケットは「開始日と終了日を持つ、期間管理が必要な作業」だけにする。リマインドはBot側の仕事でこのページの責務外。担当依頼中はボードと同レベルの独立ページ（ボードのステータスではない）で、表形式に並ぶ。タイムラインのマイルストーンはプロジェクトごとに1列で横並び。線をクリックするとその日付でマイルストーンを追加でき、◆をクリックすると名前と日付を編集できる。タイムラインのバーはドラッグで期間全体を、左端・右端のドラッグで開始日・終了日だけを変更でき、◆やそのラベルのドラッグでマイルストーンの日付も変更できる（いずれもBnderへ反映され、クリックだけなら従来どおりポップアップ・チップが開く）。日付を見る単位は「全体」「年」「月」「週」「日」のボタンで切り替える（全体は全期間が収まる幅、年は365日、月は182日、週は56日、日は14日を表示し、目盛りはその単位の刻みになる。単位を切り替えても表示中心の日付は保たれる）。どちらもBnderのマイルストーンへ反映され、Bnder側のマイルストーンも取り込む（未連携の既存マイルストーンは初回保存時にBnderへ作成）。チームで相談は会話から拾わず、設定された特定のフォーラムのDiscordスレッドだけを基準に「進行中の議題／解決／ボツになったもの」に振り分ける（状態はアプリ側DBのみ、タイトルからスレッドへリンク。ログイン情報・アカウントまとめ系チャンネルのスレッドは出さない。項目にチャンネル名やアーカイブ済み等の表記は付けない）。どのフォーラムから拾うかはページ上で設定でき、変更できるのはDiscordの管理者ロール（ふれんずいろ・甘夏に存在）を持つ人と、サーバー管理者（サーバー所有者、またはAdministrator権限を持つ人）。管理者ロールが設定されているサーバーでも、サーバー管理者は変更できる。管理者ロールが設定されていないサモナーズカルテットでは、サーバー管理者だけが変更できる。初期値は作成先フォーラム（制作議論／アイデア・意見交換）で、議題の作成先も設定したフォーラムになる。タイトルをクリックすると説明・画像がポップアップで出る。「議題を作成」から実際にDiscordスレッドを作れる（作成先は制作議論／アイデア・意見交換／アイデアとフィードバック、`DISCUSSION_PARENT_CHANNELS` で変更可）。タグ必須のフォーラム（制作議論）では議題作成フォームにタグのドロップダウンが出て、選ばないと作成できない（モデレーター専用タグは出さない）。画像付き作成は添付メタデータ付きで送る。Bot（BnderのTask Manager等）はメンバー一覧・担当候補・メンバーのドロップダウンに出さない（Discordのbotフラグで判定し1時間キャッシュ）。同一人物のサブアカウントは、管理者がメンバーページの「同一人物のアカウント」から本アカウントへ手動で紐づける（サブアカウントは名前が違うこともあるため、名前・usernameでは判定しない。候補は表示名とusernameで見分ける）。紐づけたサブアカウントは組織図・メンバー一覧・担当候補・メンバーのドロップダウンに別々に出ず、担当・担当依頼中・割り当て状況・メンション・コメントも本アカウントのものとして数える。どちらか一方だけがメンバー対象ロールを持つ場合も、その人はメンバーとして数える。サブアカウントでログインしても本アカウントとして扱われ、自分の所属設定や「自分の作業」も本アカウントのものになる。紐づけはサークル共通（`data/identity.db`）で、一度紐づければ甘夏・ふれんずいろなどこのアプリを共有するサーバーすべてに効く。紐づけ時にサブアカウントの所属・役割・リーダー・代表者は本アカウントへ寄せられ、解除しても所属は本アカウント側に残る（担当は元のまま保持され、解除で別々に戻る）。紐づけ一覧と候補は管理者にだけ送る。スレッド一覧の自動更新と作成にはサーバー `.env` の `DISCORD_BOT_TOKEN` が必要で、未設定の間はキャッシュ済み一覧を表示し、作成はその旨を返して失敗する。ログインユーザ自身のOAuthアクセストークンでは代替できない（2026-12-28公式OAuth2ドキュメントで確認：スコープ一覧にチャンネル／メッセージ書き込み系が無く、スレッド作成はbot権限のルート）。メンバーページは組織図（サークル名→代表者→セクション→セクションのリーダー→メンバー）で表示する。代表者はサークル名の下の枠で、特別な権限は無く、ドラッグで交代できる（ふれんずいろは初期値としてSeraphim）。リーダーはセクションごとに1人で、複数人を上に置きたい場合はサブセクションを重ねて上下関係を作る。リーダーがいないセクションは、セクション編集でリーダーをつけるまでリーダーを表示しない。セクションの下にサブセクションを作れ、サブセクションの下にもさらに作れる（例：Blenderセクションの下にアドバイザーと実働）。サブセクションにもリーダーとメンバーを設定でき、親セクションを削除するとサブセクションは削除したセクションの親の下へ移る。セクションは組織図で箱ごとドラッグして動かす（並び替えボタンは置かない）。別のセクションの箱や枝へ落とすとその下に入り、セクションとその下のセクションの間に現れる帯へ落とすと真ん中に入って中間セクションになる（例：アドバイザーをBlenderとモデリング・アニメーションの間へ。下にあったセクションは落としたセクションの下へ移る）。箱の左右の端へ落とすと同じ階層で並び替わる。代表者の枠やその下の帯へ落とすと代表者の直下に入り、他の最上位セクションはその下へ移る（例：マネジメントをSeraphimの直下へ。他のセクションはマネジメントの下に並ぶ）。サークル名や枝の領域へ落とすと最上位に戻る。帯は枝の幅いっぱいに高く出し、上下左右に判定を広げてあるので、帯そのものを正確に狙わなくても中間化できる。ドロップは最後に有効だったドラッグ先で判定する（内側の無効な箱の上で離しても、帯の判定が優先される）。セクション編集でも親セクションの変更と中間化はできる。既存の複数リーダーデータは先頭の1人をリーダーとし、他の人はメンバーとして残す形で移行する。リーダーにもメンバーと同じ「所属・役割を設定」ボタンがあり、所属がリーダーを務めるセクションだけでも役割を設定できる。セクションの作成・編集・削除とリーダーの設定は、Discordのマネージャーロール（ふれんずいろのみ存在）を持つ人だけが行える。マネージャーロールが設定されていないサーバーでは、サーバー管理者（サーバー所有者、またはAdministrator権限を持つ人）が行える。マネージャーロールが設定されているサーバーでは、サーバー管理者でも代行できない。他の人は自分の所属（複数セクション可）とセクション内での役割だけを設定できる。所属・役割はアプリ側DBに保持し、セクション未所属の人はその枝に並ぶ。ボードの横にはプロジェクト・セクション・メンバーのドロップダウンと「フィルタをクリア」ボタンを置き、それらで絞り込む（チームの状態・自分の作業とも。「全プロジェクト」「全セクション」「全メンバー」で個別に戻し、「フィルタをクリア」は期間の絞り込みチップも含めてまとめて解除する）。担当者やタスクの割り当て状況の名前をクリックしても、メンバーのドロップダウンが設定されるだけで画面は移らない（組織図の名前は役割の一覧を開き、そこの「ボードで見る」だけがその人のボードへ移る）。すべて・遅れあり等の状態の欄にはプロジェクト名もセクション名も入れない。タイムライン・作業一覧も同じ絞り込み行を共有する。ボード等のセクション絞り込みは、担当者の所属ではなくチケット自体に付けたセクション（チケットのポップアップで設定、このアプリ上だけの設定でBnderへは送らない。子チケットは未設定なら親のセクションに従う）で判定する。複数セクションに所属する人の他セクションの作業は出ない。「自分のセクション」は自分の所属セクションの作業だけに絞る。Blenderのような親セクションやアドバイザーのような、単体の作業が生えない組織上のセクションは、セクション編集の「ボードの絞り込みに出す」を外すと絞り込みの候補とチケットのセクション選択肢から外れ、その下のモデリング・アニメーションだけが作業のセクションとして、ツリー記号なしで並ぶ。甘夏・サモナーズカルテットにはマネージャーロールが無いため、セクションの作成・編集はサーバー管理者が行う。ロールを作って `MANAGER_ROLE_IDS`（環境変数、guild ID→role IDのJSON）かseedに設定すれば、以後はそのロールの保持者だけが行えるようになる。サーバー管理者かどうかはログイン時にDiscordの所属サーバー情報（所有者・Administrator権限）から取得してセッションに保存する。その情報が無い旧セッションは、Activity内では自動認証を一度やり直し、ブラウザでは再ログインを一度促して切り替える。未完了チケットの有無で「その他のメンバー」に分けることはしない（完了済みだけの人も同じ一覧に出る）。Discordログインを要する操作は未ログイン時も要素を表示し、Disabled＋ツールチップ「この機能はDiscordのActivityから開いたときに使えます（自動で認証されます）」で無効化する。明示的なログインボタンは無い（Discord内では自動認証、ブラウザ単体では閲覧のみ）。「チームの状態」「自分の作業」の横に「ファイル」タブが出て、そのサーバーに設定した共有ドライブ（ふれんずいろの初期値は「けものフレンズとらべる」）の追加（アップロード20MBまで）・新規フォルダ・名前変更・移動・置き換え・ゴミ箱への移動（削除はGoogle Driveと同じくゴミ箱）ができる。Googleログインは不要で、バックエンドがサービスアカウントでDrive APIを操作する。操作できるのはDiscordサーバーのメンバーだけ（Activityでは自動認証。公開URLで完全ログイン不要にすると、誰でも制作ファイルをゴミ箱へ移せてしまうため）。有効化には、Google Cloudでサービスアカウントを作り、共有ドライブのメンバー（コンテンツ管理者）に追加して、キーJSONをサーバーの `~/project-tracker/data/google-service-account.json`（または環境変数 `GOOGLE_SERVICE_ACCOUNT_FILE`）に置く。対象ドライブはサーバーごとに別々に設定できる。管理者（管理者ロール保持者とサーバー管理者。管理者ロールが無いサーバーではサーバー管理者だけ）がメンバーページの「共有ドライブ設定」から、そのサーバー専用の共有ドライブID（またはGoogle DriveのフォルダURL）とナレッジベースURLを設定する。設定は各サークルのDB（`app_settings`）に保持され、設定値自体は管理者にだけ送られる。同じサービスアカウントを各サーバーの共有ドライブのメンバー（コンテンツ管理者）に追加すること（設定画面にサービスアカウントのアドレスが出る）。ファイル名をクリックすると、バックエンドがサービスアカウントで取得して返し、端末でそのまま開く（Googleドキュメント等はPDF等へ書き出して開く。実行系のファイルだけは開かずダウンロードになる。100MB超は開けない）。Activity内では外部リンクはSDKのopenExternalLink経由で端末のブラウザに開く（通常のtarget=_blankは無反応。ナレッジベースボタンも同じ）。その際ファイルは5分だけ有効な署名付きURLで開く（端末ブラウザにはActivityのセッションCookieが無いため）。未設定のサーバーでは「ファイル」ボタンと「↗ ナレッジベース」ボタンは表示されたままDisabledになる（空にして保存すると明示的に未設定に戻る）。管理者が一度も設定していない間は、環境変数 `DRIVE_FOLDER_IDS`（guild ID→ドライブ/フォルダIDのJSON）と初期値、`KNOWLEDGE_BASE_URLS`（guild ID→URLのJSON）が使われる。環境変数 `KNOWLEDGE_BASE_URL` はふれんずいろ用で、他サーバーには出ない。内部メモは書かない（列挙のみ）。ツールはAIが見るためではなく、人間が自分の立ち位置と全体の目標を即座に理解・調整するためのもの。

## 構成
- Frontend: 静的SPA（`frontend/`、ビルド不要。GitHub Pages等へ静的配信可）
- Backend: Python標準ライブラリのみの単一プロセス（`backend/app.py`）
- Database: SQLite、サークルごとに1ファイル（`data/<circle>.db`）
- 外部API: Bnder（読み取り同期、MVP）、Google Calendar（期間予定読み取り、双方向同期は次段階）

## サークル識別子
サークルの識別子は単純な数字＝Discord guild ID（Bnderがサーバーを指すのに使うIDと同じ）を使う。

| サークル | 識別子（guild ID） |
|---|---|
| ふれんずいろ（けものフレンズとらべる） | `542689951549095957` |
| 甘夏 -アマナツ- | `956173527097172058` |
| サモナーズカルテット | `1560603078510780446` |

- API: `GET /dashboard?circle=542689951549095957` のように数字IDで指定する。内部スラッグ（`furenzuiro` 等）は後方互換の別名として受け付けるが、正規の識別子は数字ID。
- フロントエンド: `?circle=542689951549095957` でサークルを指定して開ける。画面上の切替でもURLが更新される。
- **guild IDは識別子であって認証ではない。** IDを知っていれば誰でもそのサークルのデータを取得できる。本人判定はDiscordログイン（後述）で行うが、閲覧自体は制限していない。各サーバーに見えるよう配置する前提で、他サークルからのアクセスは想定しない。

## サークル分離
既定の推奨は **1デプロイ＝1サークル＝1DB＝1組の認証情報**。環境変数 `CIRCLE=542689951549095957`（数字ID、スラッグも可）を設定すると、そのプロセスは他サークルへ403を返す。未設定時は全サークルを切り替えられる。

## セットアップ
```bash
cp .env.example .env   # 値を編集。秘密情報はリポジトリに含めない
set -a; . ./.env; set +a
python3 backend/app.py
# http://127.0.0.1:8765
```
DBは初回起動時に自動作成・初期データ投入される（`backend/seed.py`、出典は ticket-final-2026-12-28.md）。再投入したい場合は対象の `data/<circle>.db` を削除して再起動する（既存データは消える）。

## 環境変数
`.env.example` 参照。`PORT`、`CIRCLE`、`DATA_DIR`、`BNDER_API_KEYS`（サーバーごとのキーをJSONディクショナリで）、`BNDER_AUTH_HEADER`。

## Bnder API連携（双方向同期、2026-12-28実装・実キー検証済み）
- Bnder→ダッシュボード: ページアクセス時に自動取得（最大5分間隔、同期ボタンなし）。全プロジェクト・全タスクを `bnder_task_id` で対応付けて取り込む。未連携の棚卸しチケットは、タイトルが一意に一致する場合だけリンクし、重複を作らない。Bnderから消えたタスクは削除済みとして表示から外す。合意状態はBnder標準に無いため自作DB側で保持し、同期で上書きしない。Bnderから新たに現れた担当者は合意状態不明（合意済みとも意見未取得ともしない）。担当範囲・依頼状況・稼働見込みも同期で保持する。担当未定は未定のまま。
- ダッシュボード→Bnder: チケット詳細（作業一覧の「開く・編集」）からタイトル・状態（未着手／進行中／完了）・開始日・終了日・担当者（複数）・説明を編集して保存するとBnderへ反映される。新規作成は `idempotency_key` 付きでBnderにも作成される。未連携チケットは初回保存時にBnderへ作成される（自動一括送信はしない）。削除は確認のうえBnder（ゴミ箱→完全削除）とダッシュボードの両方から消す。
- 書き込み権限: 閲覧は公開のまま、作成・更新・削除はDiscordログイン済みでそのサーバーに参加しているメンバーだけ（APIが401で拒否する）。
- プロジェクト: チケットのポップアップでプロジェクトを選んで紐づける（未設定も可。新規チケットは絞り込み中のプロジェクト、子チケットは親のプロジェクトを初期値にする）。プロジェクトの追加・編集（名前・期限）もポップアップ内の小さな編集欄から行え、未保存のチケット編集は消えない。作成・編集はマネージャーロール保持者だけ（マネージャーロールが無いサーバーではサーバー管理者）。既存プロジェクトへの紐づけ自体はチケット編集としてメンバーが行える。初期データのプロジェクト（けものフレンズとらべる制作等）はBnderに対応物が無いアプリ上の分類で、紐づけてもBnder側のタスクは移動せず、同期でも分類は保持される。ポップアップから新規作成したプロジェクトはBnderにも作成を試み、成功すれば連携プロジェクトとなり、紐づけたチケットのBnderタスクもそのプロジェクトへ作成・移動される（Bnder側で別プロジェクトへ移された場合も追従する）。Bnder作成・改名に失敗した場合はアプリ上のプロジェクトとして作成・変更し、その旨を画面に表示する。
- 必須項目: タスク作成はタイトル・開始日・終了日・プロジェクト（担当者は未定が実在するため任意。セクション・親チケット・説明も任意）。議題作成はスレッドタイトル・説明（画像は任意）。プロジェクト作成・編集は名前、マイルストーンは名前・日付、セクションは名前、コメントは本文が必須。画面では赤い「*必須」で示し、未入力で保存を押すとその項目がシェイクして入力エリアが赤くなり保存できない（APIでも400で拒否）。削除と、未保存の変更があるポップアップを閉じるときは確認ポップアップが出る。ボードのカードのボタンは完了のみ。既存チケットの編集はタイトル必須のみで、期限やプロジェクトが無い既存チケットの編集は止めない。
- ボードの列はステータス基準（未着手／進行中／完了）の3列だけ。遅れあり・期限不明は期限の軸なので列にはせず、カードの表示（遅れあり○日・期限不明）と絞り込みチップ（遅れあり／期限間近／期限不明）で示す。列内は遅れ→期限順、期限不明は最後。カードを列へドラッグするかカードのボタンでステータスを変えられる。
- 検証記録（2026-12-28）: テストタスクをダッシュボード側から作成（Bnder #38）→更新→Bnder側で完了に変更→取り込みでローカルも完了→削除（Bnder 404、ローカルも消滅）まで確認。取り込み件数: ふれんずいろ32件・甘夏4件・サモナーズ1件。
- APIキーはサーバーごとに発行されるため、環境変数1つにJSONディクショナリ形式でサークルIDとキーのペアを持つ: `BNDER_API_KEYS={"542689951549095957":"...","956173527097172058":"...","1560603078510780446":"..."}`。circleに応じてそのサーバーのキーだけを使う。
- APIキーはバックエンド環境変数でのみ受け取る。フロントエンドへ渡さない（公式禁止事項）。
- 認証は公式OpenAPIのsecuritySchemesで確認済み: `Authorization: Bearer <APIキー>`。未設定時 `/api/bnder/sync?circle=...` は `not_configured` を返す。メンバー一覧 `GET /consumer/v1/guilds/{guildId}/members` も同じキーで取得する（要MANAGE系権限、1000人超は413）。
- キー発行: Bnder User Settings → Advanced → Development。ワークスペースオーナーのみ。

## Google Calendar
MVPは期間予定の読み取り表示のみ（初期データ投入分）。双方向同期は次段階で、対応表 `sync_mappings`（task↔event、etag、方向、tombstone、重複防止のUNIQUE制約）と `sync_runs` の土台を用意済み。個人カレンダーは本人が明示接続し公開範囲を設定した場合のみ扱う設計とする。

## バックアップ・復元
- バックアップ: サーバー停止後（またはSQLiteオンラインバックアップで）`data/<circle>.db`、`data/identity.db`（同一人物のアカウント紐づけ）と `.env` を別媒体へコピー。
- 復元: 同じ場所へ戻して再起動。
- アップデート: ソース更新後、DBファイルは保持したまま再起動。スキーマ変更時はマイグレーションを別途用意する。

## 設計原則
1. 担当者が決まっていない案件は、無理に担当者を設定しない（未定は未定）。
2. 共同決定は共同決定として管理し、個人の未完了タスクに変換しない。
3. 意見未取得と、依頼への未回答を区別する。
4. 誰かが動く必要がある場合でも、その人が実行することに合意したとはみなさない。
5. 管理者だからといって、他メンバーの作業や全体決定を引き受けさせない。
6. タスクが存在することと、今すぐ誰かに依頼すべきことを区別する（`request_now`）。
- 階層: サークル→プロジェクト→制作領域→成果物／マイルストーン→タスク。担当者は割り当て情報として分離（担当範囲・依頼状況・本人合意状況・稼働見込み、複数担当可）。
- 本人向け「次の作業」は最大3件（合意済みの担当のみ、遅れ→期限順）、英語切替可。本人が特定できない時は全体の順位を出さずログイン案内のみ。
- 親子関係はこのアプリ上だけの設定（Bnderはプレミアムプランでしか親子関係が作れないため、DBの `parent_id` に保持し、Bnderへは同期しない）。ポップアップの「親チケット」選択か、ボード／ガントチャート／作業一覧でのドラッグ＆ドロップ（タスクを別のタスクに重ねると子になる）で設定する。循環は拒否し、親を削除すると子は最上位に戻る。ボードに「次の作業」サイドバーは置かない（カードと重複）。ボードは小さめのスクロール領域。
- チケットはポップアップで開いて見て編集する（サイドバーではない）。タイトルにはBnderのタスク番号を付ける（`#29 第1話の脚本製作`）。子チケットはLychee Redmine式に「子チケット」見出しの下へ `#番号 名前` を並べる。作業一覧では親も表示し、子をインデントしてその下に並べる（親が別プロジェクト配下でも引き込む）。
- 各チケットは独立したURLで共有できる（`#team/board/ticket/<id>`、コメントは `.../comment/<n>`）。コメントはBnderのタスクコメントと連携し、番号（#1、#2…）をクリックするとアドレスバーがそのコメントへのリンクになり、クリップボードにもコピーされる。
- 担当者は主担当（1人）／副担当（複数可）としてこのアプリ上だけで保持する（Bnder無料プランでは複数担当ができないため、Bnderへは同期しない）。Bnder取り込みでも副担当は消えない。
- 担当依頼中（ボードと同レベルの独立ページ、専用ヘルプ付き）: 各行に「タスクを引き受ける」ボタンと「完了」ボタンがこの順で並ぶ。「タスクを引き受ける」を押すと、押した人が主担当になった状態でチケット作成画面が開き、チケットが作られたらその項目は自動で完了状態になる（明示的にリンクする）。チケットを作るまでもないものは完了ボタンで消す。
- 負荷表示: 実際にアサインされている（合意済み）件数とそのうちの遅れ件数、加えて担当依頼中の件数を分けて出す。
- 完了日時は保持しない（必要な時は会話で追う）。完了済みは作業一覧で畳んで表示する。
- ユーザー識別はDiscordユーザーIDのみを突き合わせる。username・表示名の一致では本人判定しない。同一人物のサブアカウントだけは、管理者が手動で本アカウントへ紐づけた場合に限り同じ人として扱う。
- 根拠のない完成予測は表示しない。

## 未確認事項・調査課題
- Bnder Webhookの有無と形式（確認まではポーリング前提。ページアクセス時の取得、最大5分間隔）
- custom_fieldsの定義方法と合意状態の保持方法（現状は自作DB側で保持）
- Google Calendar OAuth接続・双方向同期（次段階）
- 権限ロール実装（現状は本人判定と表示切替のみ、閲覧制限なし）
- EzoGaming本人が新画面を使う意思があるか

## project-tracker 配置（GitHub Pages + Mochahost API）

### フロントエンド（GitHub Pages）
`frontend/` 一式（`index.html`、`app.js`）がそのままGitHub Pages配置用。ビルド不要。
- 更新時は `version.json` の `version` を必ず上げる。`index.html` がキャッシュなしで `version.json` を読み、`app.js?v=<version>` を読み込む（GitHub Pagesの `max-age=600` とDiscord Activityでリロードできない問題への対策）。フッターの `build ...` 表示で読み込まれた版を確認できる。

1. GitHubにリポジトリを作成し、`frontend/` の中身をリポジトリ直下（または `docs/`）へ置いてpushする。
2. リポジトリ Settings → Pages で配信ブランチ／フォルダを選ぶ。
3. APIベースURLは既定で `https://sitenkessya.com/api/project-tracker`（`frontend/app.js` の `API_BASE`。localhost配信時のみ同一オリジン）。別APIを向ける場合は読み込み前に `window.PROJECT_TRACKER_API_BASE` を設定する。
4. サークルごとのURLはクエリで分ける。例:
   - ふれんずいろ: `https://<user>.github.io/<repo>/?circle=542689951549095957`
   - 甘夏: `https://<user>.github.io/<repo>/?circle=956173527097172058`
   - サモナーズカルテット: `https://<user>.github.io/<repo>/?circle=1560603078510780446`
   - 英語表示は `&lang=en` を付ける。

### API（Mochahost）
- 配置済み: `https://sitenkessya.com/api/project-tracker`。本体（`backend/`、`data/*.db`）はドキュメントルート外 `~/project-tracker/`、公開側は `~/public_html/api/project-tracker/` のCGI入口（`deploy/project-tracker.cgi`、実行権限付与）と `.htaccess` のみ。DB・ソースはWebから直接ダウンロードできない。
- 再配置は `backend/app.py`、`backend/seed.py` を `~/project-tracker/backend/` へ、CGIを `~/public_html/api/project-tracker/` へコピーする（既存DBは保持）。
- CORS: セッションCookieを使うため、リクエスト元オリジンをそのまま返して credentials を許可する。限定する場合は `.htaccess` の `SetEnv CORS_ORIGIN https://<user>.github.io` を有効化する。
- Cloudflareのbotチェックはブラウザからのクロスオリジンfetchで通過確認済み（2026-12-28）。除外ルールは不要。
- Bnder APIキーはサーバー側環境変数のみ。未設定時は `not_configured`。

## Discordログインと本人専用ダッシュボード

サークル／個人は一段上のタブ「チームの状態」「自分の作業」で分け、それぞれ個別にボード／タイムライン／作業一覧を持つ（チーム側はメンバー・チームで相談も）。明示的なログインボタンは無い。DiscordのActivityから開くと自動で認証され（identify + guilds + guilds.members.read スコープ、ロール情報も取得）、「自分の作業」と編集が使える。ブラウザ単体で開いた場合は閲覧のみで、その旨の案内を表示する（以前のセッションが残っていればそのまま編集でき、ログアウトもできる）。初期表示はチームの状態のボード。

- メンバー一覧はDiscordログインに依存しない。けものフレンズとらべるは「とらべる制作チーム」ロール（`542690795904565248`、【休眠】ロールは別）保持者だけに絞る。ロール取得にはサーバー `.env` の `DISCORD_BOT_TOKEN`（そのサーバーに参加し Server Members intent を有効化したbot）が必要で、取得結果は1時間キャッシュする。未設定・取得不可の間は、既に担当のある人だけを表示し、サーバー全員は出さない。編集権限もログイン時のロールで判定する（ロール情報の無い旧セッションは次回ログインまで参加判定にフォールバック）。
- ロールからセクションをインポートする機能も管理者だけに見える（メンバーページの「ロールからインポート」）。Discordのロール一覧から必要なものだけにチェックを入れると、ロール名がそのままセクション名になり（ロール名がセクション名になっていることがあるため）、ロール保持者がそのセクションのメンバーになる。既に同じ名前のセクションがある場合は重複を作らずそのセクションに紐づけ（`sections.discord_role_id`）、再インポートでは同じセクションを再利用してロール名の変更に追従する。保持者の追加が既定で、ロールから外れた人をセクションからも外す同期は明示的に選んだときだけ行う。Discord側へは書き戻さない。候補（ロール一覧・保持者数・紐づき状態）は管理者にしか送らない。メンバーとして数えるロールは、メンバーページで管理者（管理者ロール保持者とサーバー管理者。管理者ロールが無いサーバーではサーバー管理者だけ）だけに見える設定で変更できる。設定した場合はそのロール保持者だけがメンバー一覧・担当候補・メンバーのドロップダウンに出る。未設定（明示的に外した場合を含む）ならDiscordサーバーの人間メンバー全員。管理者が一度も設定していない間は従来どおりで、ふれんずいろは「とらべる制作チーム」ロール保持者だけ、他サークルはDiscordサーバーの人間メンバー全員をメンバー一覧にする（Bot経由で取得し1時間キャッシュ。Botは参加済みで、Developer PortalのBotタブ→Privileged Gateway IntentsでServer Members intentを有効化する必要がある。有効化前はメンバー一覧取得が403 Missing Accessになる。2026-12-28確認：Project TrackerのBotは特権intent未有効）。Bnderメンバー（`GET /consumer/v1/guilds/{guildId}/members`）はサーバーの実メンバーより少なく（甘夏はサーバー17人中11人でnege等が欠ける。Bnderが知っている人だけが返る）、名簿の土台には使わない。Discord一覧が取れない間だけ、Bnderメンバーとアプリで既に知っている人（担当者・セクション所属等）の和集合を暫定表示する。Discord一覧が取れるようになると、サーバーを離れた人は一覧から外れる。Bnderのメンバー応答にロールは含まれない（2026-12-28確認）。
- 本人の付き合わせ: DiscordユーザーIDのみ。表示名はロール／BnderロスターのID一致、次に対応表（`backend/seed.py` の `MEMBER_DISCORD_IDS`、`DISCORD_MEMBER_MAP` で上書き可）から引く。名前表記の一致では判定しない。
- セッションはHMAC署名付きCookie（`pt_session`、HttpOnly、30日）。サーバー側ストア無しでCGIでも動く。フロントが別オリジン（GitHub Pages）のため `SameSite=None; Secure`、CORSはリクエスト元オリジンを返して credentials を許可する。
- OAuth未設定時はログイン無効で、従来通り誰でも閲覧できる。

### ユーザーが行う設定（Discord開発者ポータル）
1. https://discord.com/developers/applications で New Application を作成する（名前は任意。例: project-tracker）。
2. OAuth2 → Redirects に次を登録する:
   `https://sitenkessya.com/api/project-tracker/auth/callback`
3. OAuth2 → Client ID と Client Secret を控える（Secretはチャットやリポジトリに貼らない）。
4. Mochahostの `~/project-tracker/.env`（ドキュメントルート外、権限600）に書く:
   ```
   DISCORD_CLIENT_ID=<Client ID>
   DISCORD_CLIENT_SECRET=<Client Secret>
   SESSION_SECRET=<ランダムな長い文字列>
   DISCORD_REDIRECT_URI=https://sitenkessya.com/api/project-tracker/auth/callback
   # 任意: 戻り先オリジンの限定（カンマ区切り）
   # FRONTEND_ORIGINS=https://<user>.github.io
   # 任意: Bnderメンバー取得・読み取り同期用。キーはサーバーごとに発行されるため
   # JSONディクショナリでサークルIDとキーのペアを持つ
   # BNDER_API_KEYS={"542689951549095957":"<ふれんずいろのAPIキー>","956173527097172058":"<甘夏のAPIキー>","1560603078510780446":"<サモナーズカルテットのAPIキー>"}
   ```
5. 設定後は再配置不要（CGIが毎回 `.env` を読む）。

ローカル確認時はリダイレクトURIに `http://127.0.0.1:8765/auth/callback` も登録し、`.env` の `DISCORD_REDIRECT_URI` をそちらに合わせる。

## Discord Activity（Embedded App SDK）

GitHub PagesのフロントをDiscord ActivityとしてDiscord上で直接動かし、ユーザー情報を自動取得する。認証中継（トークン交換）はCloudflare Workersを別に立てず、既存のMochahost APIが担う：`POST /auth/activity-token` がSDKのauthorizeで得たcodeを、サーバー側だけにあるClient Secretで交換し、Activity用セッションCookie（`Domain=<client_id>.discordsays.com; SameSite=None; Secure; Partitioned`、Discord公式のNetworkingガイド準拠）を設定して、SDKのauthenticateに必要なaccess_tokenを返す。秘密鍵をフロントに置かない。

- フロントは起動URLの `frame_id` 有無でDiscord内かどうかを判定する。Discord内ではサークル＝起動したサーバーの `guild_id`、APIはURL Mapping経由の `/pt`（→ `sitenkessya.com/api/project-tracker`）を叩き、Embedded App SDK（`frontend/discord-sdk/` に同梱、@discord/embedded-app-sdk 2.5.0、MIT）で自動認証する。SDKのモジュール群には `_virtual/` ディレクトリがあり、GitHub Pages（Jekyll）が配信しないため404になる（2026-12-28実測）。そのため読み込みは1ファイルに束ねた `frontend/discord-sdk.bundle.js`（`bun build` で生成、`window.DiscordSDK` を公開）を使い、あわせて `.nojekyll` を置く。ログインボタンもログアウトボタンも出ない。
- ブラウザ単体では閲覧のみ。編集や「自分の作業」はActivityから開く。以前のブラウザログインのセッションが残っていればそのまま使え、ログアウトもできる。
- 外部API通信はすべてURL Mappings経由になる（Activityはサンドボックスで、未マッピングの外部URLはCSPで遮断される）。
- ActivityのCSPは `script-src 'self' 'unsafe-eval' 'nonce-…'` で `'unsafe-inline'` がない（2026-12-28、discordsays.comの応答ヘッダーで実測）。インライン `<script>` にはプロキシがnonceを付けるので動くが、テンプレート内の `onclick=` 等のインラインイベントハンドラは無言で遮断され、タブ切替もポップアップも反応しなくなる。`app.js` 冒頭の変換器が、DOMに入った要素のインラインハンドラを `addEventListener` に付け替える（`'unsafe-eval'` があるため `Function` 生成は許可される）。新しい操作を足すときもこの変換に乗る形（インラインハンドラか `addEventListener`）にすること。

### ユーザーが行う設定（Discord Developer Portal、Activity用）
既存のOAuth用アプリケーション（Client ID/Secretがサーバー `.env` にあるもの）をそのまま使う。

1. **Installation**: User Install と Guild Install の両方を有効にする。
2. **OAuth2 → Redirects**: 既存の `https://sitenkessya.com/api/project-tracker/auth/callback` に加えて、プレースホルダとして `https://127.0.0.1` を追加して保存する（ActivityのauthorizeはSDKが戻り先を処理する）。
3. **Activities → Settings**: Enable Activities をオンにする（既定のLaunchコマンドが作られる）。Supported Platforms で使うプラットフォーム（Desktop / Web / iOS / Android）にチェックする。
4. **Activities → URL Mappings**: 次の2件を設定する（TARGETに `https://` は付けない。`/pt` を `/` より先に置く）。
   - PREFIX `/pt` → TARGET `sitenkessya.com/api/project-tracker`
   - PREFIX `/` → TARGET `seraphg9.github.io/project-tracker`
5. Application URL Override は無効のままにする。

### サーバーへの導入とテスト手順
1. フロント（GitHub Pages）とAPI（Mochahost）を最新に配置する。`.env` の追加設定は不要（既存の `DISCORD_CLIENT_ID` / `DISCORD_CLIENT_SECRET` を使う）。トークン交換でredirect_uri不一致になる場合だけ、`.env` に `DISCORD_ACTIVITY_REDIRECT_URI=https://127.0.0.1` を足す。
2. Discordクライアントで開発者モードを有効にする（ユーザー設定 → 詳細設定）。開発中のActivityはアプリ所有者／開発チームメンバーだけが起動できる。
3. 対象サーバー（ふれんずいろ等）のボイス／テキストチャンネルでApp Launcherを開き、このアプリのActivityを起動する。
4. 初回は認可モーダルが出るので許可する。自動で認証され、右上に自分の名前が出て、「自分の作業」と編集（チケット作成等）が使えることを確認する。ログインボタンが出ないことも確認する。
5. ブラウザで従来URL（`?circle=<guild ID>`）を開き、閲覧のみで案内文が出ること、既存セッションがあれば編集できることを確認する。
6. うまくいかない場合: 画面が真っ白／`blocked:csp` はURL MappingsのTARGET形式（`https://` を付けていないか、`/pt` が `/` より先か）を疑う。認証で失敗する場合は、画面のバナーに出る失敗段階（`sdk-ready` / `authorize` / `token-exchange` / `authenticate` / `session-cookie`）と理由を見る。`token-exchange: HTTP 403 non-JSON response` はCloudflareのbotチェック（次項）、`authorize` はRedirectsの `https://127.0.0.1` 登録、`token-exchange` の `invalid_client` 等はサーバー `.env` のClient ID/Secretが同じアプリのものかを確認する。サーバー側はホストのエラーログに `project-tracker activity-auth stage=... status=... error=...` を残す（code/token/secretは出さない）。
7. Activity経由のAPI通信はDiscordのプロキシから来るため、sitenkessya.com側のCloudflare botチェックに当たる場合がある（2026-12-28、VMからのPOSTでチャレンジを確認。GETは通過）。Activity内で保存や認証だけ失敗する場合は、CloudflareのWAFカスタムルールで `/api/project-tracker/*` へのbotチェックをスキップする。

## プライバシーポリシー・利用規約

Discordアプリ認証（App Verification）用に、日英併記の公開ページを用意している。

- プライバシーポリシー: https://seraphg9.github.io/project-tracker/privacy.html
- 利用規約: https://seraphg9.github.io/project-tracker/terms.html

### 常時起動について
Discord Activityを常時起動しておく方法は無い。公式仕様では、ActivityのインスタンスはユーザーがApp LauncherのEntry Pointコマンドを実行するか、interactionへの `LAUNCH_ACTIVITY` 応答で開いたときに作られ、チャンネル内の全員が離れる／閉じるとそのインスタンスは終了して再利用されない。botが勝手に起動し続けるAPIも無い。

代替案:
- 起動リンク `https://discord.com/activities/<アプリケーションID>?custom_id=<サーバーID>` をチャンネルにピン留めする。クリックで起動し、`custom_id` のサーバーIDをサークルとして開く（フロントが対応済み）。ふれんずいろ用は `custom_id=542689951549095957`。
- 誰か1人がActivityを開いたままにしておけば、その間は同じインスタンスに他の人も参加できる。
- セッションCookieは30日有効なので、開き直しても自動認証される（初回の認可モーダルは一度だけ）。

### ダッシュボードの起動ボタン
テキストチャンネルにProject Tracker自身のボタン付きメッセージをピン留めすると、通話に入らずそのチャンネルでActivityを起動できる。ボタンには各サーバーの識別子が初めから付いている（`custom_id=launch-project-tracker:<guild_id>`、投稿スクリプトがチャンネルのguild_idから作る）。そのMESSAGE_COMPONENT interaction（type 3）はInteractions Endpoint（Cloudflare Worker `deploy/interactions-worker.js`、origin側 `backend/app.py` も同じ応答）が、custom_idのguild_idとinteractionのguild_idが一致することを確認して `{"type":12}`（LAUNCH_ACTIVITY）を返す。DiscordはActivity起動URLにもguild_idを付け、フロントはDiscord内ではそれをサークルとして最優先で使うため、各サーバーのボタンはそのサーバーのボードを開く（DM起動時は起動リンクのcustom_idがフォールバック）。Workerを更新したらCloudflareダッシュボード（または接続済みCloudflare API／Wrangler）で再デプロイすること。ボタン付きメッセージはProject Trackerアプリ自身が送る必要がある（別アプリのボタンではそのアプリのActivityしか起動できない）ため、先にBotを対象サーバーへ参加させる。Bot招待URL（View Channel / Send Messages / Read Message History / Use Embedded Activities / Create Public Threads / Send Messages in Threads / Attach Files / Embed Links。議題作成にはフォーラム側でもこの権限が要る）: ふれんずいろ `https://discord.com/oauth2/authorize?client_id=1586936874230874275&scope=bot%20applications.commands&permissions=2252658807262208&guild_id=542689951549095957&disable_guild_select=true`、甘夏 `https://discord.com/oauth2/authorize?client_id=1586936874230874275&scope=bot%20applications.commands&permissions=2252658807262208&guild_id=956173527097172058&disable_guild_select=true`、サモナーズカルテット `https://discord.com/oauth2/authorize?client_id=1586936874230874275&scope=bot%20applications.commands&permissions=2252658807262208&guild_id=1560603078510780446&disable_guild_select=true`。他サーバーへボタンを置く場合は、そのサーバーのテキストチャンネルIDを引数に `python3 ~/project-tracker/post-launch-button.py <channel_id>` を実行する（custom_idのguild_idはチャンネルから自動で付く）。📅ダッシュボードは@everyoneにView Channelのdeny上書きがあるため、参加後にBotのロール（またはBotユーザー）へ同チャンネルの上書きで上記権限を許可する。その後サーバーで `python3 ~/project-tracker/post-launch-button.py` を実行すると、📅ダッシュボード（`1586999884819734558`）へ投稿してピン留めする（既にピン留め済みなら何もしない）。

### Activity起動時のチャンネルメッセージを止める
既定のEntry Point handler（DISCORD_LAUNCH_ACTIVITY）は、誰かがActivityを開くたびに起動したチャンネルへメッセージを投稿する。止めるには:
1. Developer Portal > General Information の Public Key をサーバー `~/project-tracker/.env` に `DISCORD_PUBLIC_KEY=` として書く。
2. Developer Portal > General Information の Interactions Endpoint URL に `https://sitenkessya.com/api/project-tracker/interactions` を保存する（保存時にDiscordがPINGで検証する）。
3. Project TrackerアプリのBotトークンを `.env` の `DISCORD_BOT_TOKEN=` に書く（名簿取得・スレッド作成と共通。Botはサーバー参加＋Server Members intent）。
4. サーバーで `python3 ~/project-tracker/set-entry-point-handler.py` を一度実行し、Entry PointのhandlerをAPP_HANDLER（1）に変える。以後はInteractionsエンドポイントがLAUNCH_ACTIVITYだけを返し、チャンネルには何も投稿されない。
順序を守ること。handlerを先に変えると、エンドポイント未設定の間Activityが起動しなくなる。

PING検証が失敗する場合（2026-12-28確認）: エンドポイント自体は正しい（署名付きPING→`200 {"type":1}`、署名なし→401、ローカルでEd25519署名を生成して検証済み。Public Keyは64桁hexで.envに反映済み）。ただしMochahost側のImunify360 WebShieldが、データセンターIPからのPOSTにJS botチェック（「Please wait while your request is being verified...」のHTML 200）を返すことがあり、DiscordはJSを実行できないのでPING検証に失敗する。VMからのPOSTで再現済みで、DiscordのPINGがオリジンに届いた記録はアクセスログに無かった。切り分け用に、オリジンに届いたInteractionsリクエストはサーバー `~/project-tracker/data/interactions.log` に1行ずつ記録される（署名・本文は記録しない）。保存を再試行してこのログにもアクセスログにも何も残らなければ、オリジン到達前に止まっている。対策は、Mochahostサポート／cPanelのImunifyに `/api/project-tracker/interactions`（できれば `/api/project-tracker/*`）のbotチェック除外を依頼するか、InteractionsエンドポイントだけをWebShieldの無い場所（例: Cloudflare Workerで署名検証してPINGにPong、Entry Pointにtype 12を返す）へ移すこと。cPanelでsitenkessya.comのModSecurityを切る方法もあるが、ドメイン全体の保護が落ちるうえWebShieldとは別物で効く保証はない。

### 議題作成とBotのフォーラム権限・Markdown表示
議題（Discordスレッド）の作成はProject TrackerのBotが行うため、作成先フォーラムでBotのロールに「チャンネルを見る」「公開スレッドの作成」「スレッドでメッセージを送信」が必要。フォーラム側で@everyoneの「チャンネルを見る」が拒否されている場合は、Botのロールへの許可上書きが無いとBotがフォーラム自体を見られず、作成は502になる（2026-12-28、ふれんずいろ「制作議論」で確認。画面には必要な権限を表示する）。説明文・コメントはDiscord Markdownとしてレンダリングし、メンションは名前で出す（`<@ユーザー>`はメンバー名、`<@&ロール>`はロール名。ロール名はBot経由で取得して1時間キャッシュ）。
