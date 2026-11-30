# Console POS Register (pos.ts)
​TypeScript で実装したコンソール（CLI）ベースのレジスタ（POSレジ）操作サンプルです。商品マスタ参照、カート操作、軽減税率（8%）と標準税率（10%）を分けた集計、預かり金・お釣り計算、レシート出力、日計売上の確認までを単一ファイルにまとめています。
​特徴
​対話型 CLI 操作: node:readline/promises によるシンプルなコマンド入力ループ
​軽減税率（8%）／標準税率（10%）対応: 商品区分ごとに小計と消費税額を集計（端数は Math.floor で切り捨て）
​会計・お釣り計算・レシート出力: 不足金額の検知、お釣り算出、レシート整形表示、累計売上の加算
​状態のカプセル化: カートと累計売上を Register クラス内に保持し、機能拡張しやすい構成
​必要環境・実行方法
​Node.js（v22.6 以降推奨）を用意し、pos.ts を配置したディレクトリで実行します。
# Node.js 22.6+（型ストリッピング実行）
node --experimental-strip-types pos.ts

# または tsx を使用する場合
npx tsx pos.ts
コマンド一覧
コマンド 引数 説明 例
list なし 商品マスタ一覧を表示 list
add <コード> [数量] カートに商品を追加（数量省略時は 1） add 101 2
del <コード> 指定した商品コードをカートから削除 del 101
cart なし 現在のカート内容と税抜小計・消費税・税込合計を表示 cart
clear なし カートの中身をすべてクリア clear
pay <預かり金額> 会計処理を実行し、お釣りとレシートを表示 pay 1000
sales なし 本日の累計売上（税込）を表示 sales
help なし コマンドヘルプを表示 help
exit なし 累計売上を表示して終了 exit
初期商品マスタ（CATALOG）
商品コード 商品名 税抜価格 税区分
101 おにぎり 鮭 ¥150 軽減税率 8%
102 ブレンドコーヒー ¥180 軽減税率 8%
201 ボールペン 黒 ¥120 標準税率 10%
202 ノート A5 ¥300 標準税率 10%
構成・拡張のヒント
​CATALOG / TAX_RATE_*: 商品データや税率定数、端数処理（Math.floor / Math.round / Math.ceil）を定義しています。
​Register クラス: addItem、removeItem、clearCart、calculateTotals、printCart、checkout、printCatalog、printDailySummary を責務ごとに分離しています。
​拡張案: 外部 JSON/SQLite による商品マスタ・取引履歴の永続化、割引・クーポン適用、返品/取消ログ、単体テストの追加などを組み込みやすい設計です。
