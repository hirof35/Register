import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

interface Product {
  code: string;
  name: string;
  price: number; // 税抜価格（円）
  isReducedTax?: boolean; // 軽減税率（8%）対象かどうか
}

interface CartItem {
  product: Product;
  quantity: number;
}

const CATALOG: Record<string, Product> = {
  "101": { code: "101", name: "おにぎり 鮭", price: 150, isReducedTax: true },
  "102": { code: "102", name: "ブレンドコーヒー", price: 180, isReducedTax: true },
  "201": { code: "201", name: "ボールペン 黒", price: 120, isReducedTax: false },
  "202": { code: "202", name: "ノート A5", price: 300, isReducedTax: false },
};

const TAX_RATE_STANDARD = 0.1; // 10%
const TAX_RATE_REDUCED = 0.08; // 8%

class Register {
  private cart = new Map<string, CartItem>();
  private totalSales = 0;

  addItem(code: string, quantity = 1): boolean {
    const product = CATALOG[code];
    if (!product) {
      console.log(`⚠️ 商品コード「${code}」が見つかりません。`);
      return false;
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      console.log("⚠️ 数量は1以上の整数を指定してください。");
      return false;
    }

    const existing = this.cart.get(code);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.cart.set(code, { product, quantity });
    }
    console.log(`✅ 追加: ${product.name} × ${quantity}`);
    return true;
  }

  removeItem(code: string): boolean {
    const removed = this.cart.delete(code);
    if (removed) {
      console.log(`🗑️ カートから削除しました（コード: ${code}）。`);
    } else {
      console.log(`⚠️ カートに商品コード「${code}」はありません。`);
    }
    return removed;
  }

  clearCart(): void {
    this.cart.clear();
    console.log("🧹 カートをクリアしました。");
  }

  calculateTotals() {
    let subtotal8 = 0;
    let subtotal10 = 0;

    for (const { product, quantity } of this.cart.values()) {
      const lineTotal = product.price * quantity;
      if (product.isReducedTax) {
        subtotal8 += lineTotal;
      } else {
        subtotal10 += lineTotal;
      }
    }

    const tax8 = Math.floor(subtotal8 * TAX_RATE_REDUCED);
    const tax10 = Math.floor(subtotal10 * TAX_RATE_STANDARD);
    const subtotal = subtotal8 + subtotal10;
    const tax = tax8 + tax10;
    const grandTotal = subtotal + tax;

    return { subtotal, subtotal8, subtotal10, tax8, tax10, tax, grandTotal };
  }

  printCart(): void {
    if (this.cart.size === 0) {
      console.log("🛒 カートは空です。");
      return;
    }

    console.log("\n--- 現在のカート ---");
    for (const { product, quantity } of this.cart.values()) {
      const mark = product.isReducedTax ? "※" : " ";
      const linePrice = product.price * quantity;
      console.log(
        `[${product.code}] ${product.name}${mark} ¥${product.price} × ${quantity} = ¥${linePrice}`
      );
    }
    const { subtotal, tax, grandTotal } = this.calculateTotals();
    console.log("--------------------");
    console.log(`税抜小計: ¥${subtotal} / 消費税: ¥${tax}`);
    console.log(`合計(税込): ¥${grandTotal}  (※は軽減税率8%)\n`);
  }

  checkout(paidAmount: number): boolean {
    if (this.cart.size === 0) {
      console.log("⚠️ カートが空のため会計できません。");
      return false;
    }

    const { subtotal, subtotal8, subtotal10, tax8, tax10, tax, grandTotal } =
      this.calculateTotals();

    if (!Number.isFinite(paidAmount) || paidAmount < grandTotal) {
      console.log(
        `⚠️ 預かり金が不足しています。合計: ¥${grandTotal} / 預かり: ¥${paidAmount}`
      );
      return false;
    }

    const change = paidAmount - grandTotal;
    this.totalSales += grandTotal;

    console.log("\n===============================");
    console.log("           レシート           ");
    console.log("===============================");
    for (const { product, quantity } of this.cart.values()) {
      const mark = product.isReducedTax ? "※" : " ";
      console.log(
        `${product.name}${mark}  ¥${product.price} x${quantity}   ¥${product.price * quantity}`
      );
    }
    console.log("-------------------------------");
    console.log(`税抜小計       ¥${subtotal}`);
    if (subtotal8 > 0) console.log(`  8%対象      ¥${subtotal8} (税 ¥${tax8})`);
    if (subtotal10 > 0) console.log(`  10%対象     ¥${subtotal10} (税 ¥${tax10})`);
    console.log(`消費税合計     ¥${tax}`);
    console.log(`合計(税込)     ¥${grandTotal}`);
    console.log(`お預かり       ¥${paidAmount}`);
    console.log(`お釣り         ¥${change}`);
    console.log("===============================\n");

    this.cart.clear();
    return true;
  }

  printCatalog(): void {
    console.log("\n--- 商品マスタ ---");
    for (const p of Object.values(CATALOG)) {
      const taxLabel = p.isReducedTax ? "軽減8%" : "標準10%";
      console.log(`${p.code}: ${p.name} - ¥${p.price} (税抜 / ${taxLabel})`);
    }
    console.log("------------------\n");
  }

  printDailySummary(): void {
    console.log(`📊 本日累計売上（税込）: ¥${this.totalSales}`);
  }
}

function printHelp(): void {
  console.log(`
コマンド一覧:
  list              商品マスタを表示
  add <コード> [数]  商品をカートに追加（例: add 101 2）
  del <コード>       カートから商品を削除（例: del 101）
  cart              現在のカート・合計を表示
  clear             カートを空にする
  pay <金額>         会計・お釣り計算・レシート出力（例: pay 1000）
  sales             本日累計売上を表示
  help              このヘルプを表示
  exit              終了
`);
}

async function main() {
  const rl = readline.createInterface({ input, output });
  const register = new Register();

  console.log("🧾 コンソールPOSレジを起動しました。");
  register.printCatalog();
  printHelp();

  while (true) {
    const raw = (await rl.question("POS> ")).trim();
    if (!raw) continue;

    const [cmd, arg1, arg2] = raw.split(/\s+/);

    switch (cmd.toLowerCase()) {
      case "list":
        register.printCatalog();
        break;
      case "add":
        if (!arg1) {
          console.log("使い方: add <商品コード> [数量]");
          break;
        }
        register.addItem(arg1, arg2 ? Number(arg2) : 1);
        break;
      case "del":
        if (!arg1) {
          console.log("使い方: del <商品コード>");
          break;
        }
        register.removeItem(arg1);
        break;
      case "cart":
        register.printCart();
        break;
      case "clear":
        register.clearCart();
        break;
      case "pay": {
        if (!arg1 || Number.isNaN(Number(arg1))) {
          console.log("使い方: pay <預かり金額>");
          break;
        }
        register.checkout(Number(arg1));
        break;
      }
      case "sales":
        register.printDailySummary();
        break;
      case "help":
        printHelp();
        break;
      case "exit":
        register.printDailySummary();
        rl.close();
        console.log("終了します。");
        return;
      default:
        console.log(`不明なコマンド「${cmd}」。help で一覧を確認できます。`);
    }
  }
}

main();
