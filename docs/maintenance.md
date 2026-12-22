# 公開版の保守

公開先は https://chameleonjp.com/inu_to_amayadori/ です。第39版はプレイヤーの版、第22稿は台本の版です。URLや保存キーに第39版を使いません。

## 編集する場所

| 内容 | 場所 | 変更後の確認 |
| --- | --- | --- |
| 物語 | scenario/public/edition22.scenario と edition22.json | 執筆側の同じ書き出しを置き、下記の取り込みを実行します |
| 分岐・結末・保存 | dist/edition22 の routes.js、endings.js、play.js | 続き、分岐の選び直し、本編と番外編の往復を確認します |
| 改頁・入力 | 同じフォルダの reading.js、boot.js、play.css | 標準と大きめ、縦横で確認します |
| 絵・演出・音 | dist/art と dist/edition22 の stage、actor、motion、direction、sound、foley など | 冒頭の明るい画面と切替、音の再開を確かめます |
| シェアと実験場 | dist/index.html、dist/edition22/share.js、dist/integration/starts.js | タイトル画像と共有URL、開始数を確認します |
| 旧記録専用 | dist/edition17、dist/edition18 と対応する入口 | 古い記録がある場合の設定リンクを維持します |

## 検査と公開

原稿を入れ替えたときだけ `node checks/edition22/import-text.mjs scenario/public/edition22.json --write` で manuscript.js を作り直します。通常はルートで `bash scripts/verify.sh` を実行します。Node.js と Python 3 が必要です。ローカル表示は `python3 -m http.server 8000 --directory dist` で確認できます。

実験場を隣に chameleonjp_lab として取得し、Playwright の Chromium と WebKit を用意して `node checks/release.cjs` を実行します。実験場の場所は LAB_DIR でも指定できます。通信はテスト内で置き換え、実際の集計は増やしません。新しく本編を始めた時だけ同じ開始番号を再送可能な形で保管します。続き、選び直し、番外編、確認の取り消しでは増やしません。

公開対象は dist の追跡ファイルだけです。第17・18版は旧記録の参照用です。通常のプレイヤーは第22稿を開きます。画像は共用し、旧版からの相対パスも維持します。動作確認用の一時ファイルは `node checks/edition22/prepare.mjs --clean` で外します。

配信には chameleonjp-home-pages の release/amayadori.json で、検査した main のコミットと公開ファイルごとの SHA-256 を指定します。更新時は配信側でもその一覧と実体を照合してから反映します。タイトル、序盤、共有画像では振り向く前の犬を使います。

## 第40版の分岐確認

`node checks/dialog-focus.cjs` で、2番目以降を選んだ状態で設定や履歴を閉じる瞬間に幅が戻る場合を検査します。ブラウザの閉じた通知より早い描き直し、次のフレーム、通知後の3通りを全28分岐の61回答で確認します。Enter とスペースで実際の行き先も照合します。第39版の本文、画像、保存形式は同じです。
