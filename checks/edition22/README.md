# 第22稿をシナリオゲームとして検査する

最新版は `dist/index.html` と `dist/edition22/`。文章を送り、選択肢が出たところで選ぶ。絵への操作は必要ない。旧版は以前の記録から読み返す人のために残している。

## 演出とセーブの対応

原稿に残る旧操作85か所は、読み込み時に `cut: true` という目印だけを残す。旧案内の文言はゲームで使わない。`original-actions.json` は照合専用。前版で操作が必要だった14か所は `cinema.js` で本文と一緒に自動再生する。残り71か所も追加の操作は不要。42か所あるバッドエンド内の旧操作も含む。

`enterCut` が初回の表示時に最終状態を確定する。新しく遊ぶ場合、皿は回さず、洗面器は石段中央に置く。すでにある向きと位置を読み込み時に変更しない。アニメーションは本文を送らず、得点や選択履歴も更新しない。「動きを抑える」、再開、読み返し、前の文章への移動では完成後の絵を確認する。振り向き演出は従来どおり顔が見えてから次の台詞を出す。

`node checks/edition22/novel-test.mjs` の末尾に前版の `dist/edition22` フォルダを指定すると、旧版の保存処理と現行の読み込み処理を組み合わせて確認できる。ユーザーの端末内のデータは使わない。画像の設定、好感度、結末帳、本編と別編、皿の2方向、洗面器の3位置、操作直前と直後の両方を含む。

## 2つの原稿を照合する

STUDIO にシナリオ管理のルートフォルダを指定して、ゲーム側のルートで実行する。

```sh
python3 checks/edition22/verify-source.py "$STUDIO/public/edition22.scenario" "$STUDIO/public/edition22.json" dist/edition22/manuscript.js
node checks/edition22/import-text.mjs "$STUDIO/public/edition22.json"
node checks/edition22/paths-test.mjs
node checks/edition22/direction-test.cjs
node checks/edition22/locations-test.mjs
node checks/edition22/animation-test.mjs
node checks/edition22/novel-test.mjs
node checks/edition22/continuity-audio.mjs
node checks/edition22/sound-test.mjs
```

import-text は比較だけ行う。再生成する場合だけ末尾に --write をつける。シナリオ管理側では node --test scripts/edition22.test.mjs で旧稿との分離、試読、復元、変更の競合も調べる。

## 背景と動きの確認

同じ原稿のまま、場面と選択記録から絵を決める。`locations.js` の `illustratedSet` が戸口の向き、寝具、麦茶と水を選ぶ。
`p3-*.webp` を使用。玄関では犬と背景を一緒に描いた絵に、犬の切り抜きを重ねない。玄関の瞬きは正面の絵だけに限る。
描画の確認には、検査専用ページの `/verify22.html?stills=promise.5,promise.5.blink,promise.5&size=402` で開眼、閉眼、開眼を比較できる。
`sleep.2.pillow` で別の寝具、`work.1.tea` で麦茶、`god.54.left` と `god.54.right` で以前の記録で洗面器を置いた左右の端を確認できる。
表示検査は配信用の実装で画像を復号し、表示中の背景と照合する。画像の光源、輪郭、位置、本文の手がかりは実画面も比較する。
一時ファイルを `node checks/edition22/prepare.mjs --clean` で除いた後に配信用の検査を実行する。

犬が立ち上がる前後は `/verify22.html?stills=turn.4,turn.5.mid,turn.6&size=402` で確認する。4つの姿勢を描いた `visitor-step.webp` は、足を上げてから地面に着く順に切り替える。台詞の間は立ち姿を保つ。麦茶の検査は表示から1.1秒後と実際の再生終了時に本文が変わっていないことを別々に確認する。

## 画面を確認する

`node checks/edition22/prepare.mjs --make` で一時ファイルを作り、プレビューで `/verify22.html` を前面に表示する。全2,307ページ、分岐、設定、旧記録からの再開、結末を確認する。自動操作の記録はメモリだけに置く。画面の幅は320、390、402、430、844で、個別確認には `?size=402` などを使う。

`/verify22.html?stills=tag.13.mid,tag.13,tag.13.big&size=402` で演出途中、通常表示、大きめの文字を並べて確認できる。静止画モードは実際のゲーム進行と別に検査する。音の検査は発音指示、信号、順序と消音の確認まで。実機の音量や端末固有の余白は実機での確認が必要。

一時ファイルは `node checks/edition22/prepare.mjs --clean` で削除する。その後で `node checks/edition22/prepare.mjs --check` と上記の原稿照合・検査を実行する。配信用ファイルの中に検査用ページを残さない。

## ゲーム第32版の追加検査

原稿と保存キーは第22稿のまま。方向の検査では bye の4〜7ページと another の21〜27ページの切り替えを確認する。振り向きの検査では、933ミリ秒まで6番目の画像（0始まり）にとどまり、934ミリ秒で7番へ進むこと、画像失敗・離脱でも進行を妨げないことを確認する。
玄関の閉眼時は r32-lids.webp と p3-genkan.webp の2枚を同じ座標で描画する。旧 p3-blink.webp は照合用で、新しいプレイヤーは読み込まない。
screen-check.js は選択肢表示時の絵と本文の高さを choiceScreens に記録し、小画面の上限、選択肢の高さ、本文の続きを検査していた。

## ゲーム第33版の改ページと選択肢

reading.js が原稿を画面の行に分ける。原稿データの位置は変えない。別の行にまたがる強調も元の位置を使う。選択画面へ進む場合だけ選択肢を作る。以前の進行記録には reading と mainReading がなくてもよい。以前の位置を読み込んだときに選択肢を先に表示しない。

通常の検査で全2,307ページを標準と大きめの文字で確認する。各画面の本文を順に連結して原稿と比較し、途中で選択肢が作られていないこと、本文の幅と高さ、連打の抑止、選択肢から戻る動作を確認する。文字サイズの変更・再開・履歴は spring の22ページが対象。端末の余白を追加した条件では28分岐を再確認する。choiceScreens は往復を含む測定記録。検査は最長360秒。

一時ページの /sample22.html?scene=spring&page=22&view=big&part=1 で今回の台詞を確認できる。part は1から数えた表示順。320×568なら 1、2、3 が本文、4 が選択画面。表示できる行数は書体と画面サイズで変わる。実際の端末の Safari では画面下部の余白も含めて確認する。
