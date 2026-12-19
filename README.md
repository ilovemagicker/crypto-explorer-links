# 區塊瀏覽器連結產生器（Crypto Explorer Links）

輸入交易哈希、地址或區塊高度，自動辨識所屬區塊鏈與類型，產生常用公開區塊瀏覽器的連結。只在本地組合網址，不呼叫任何 API，也不需要金鑰。

## 功能

- **比特幣**：mempool.space、Blockstream、Blockchain.com（交易、地址、區塊）
- **以太坊／EVM**：Etherscan、Blockscout、OKLink（交易、地址、區塊）
- **Solana**：Solscan、Solana Explorer、SolanaFM（交易、帳戶、slot）
- 貼上已有的瀏覽器連結，也可以取出其中的哈希或地址，轉成其他瀏覽器的連結
- 輸入可能有多種意思時（例如 64 位十六進位可能是比特幣交易 ID 或區塊哈希；純數字可能是各鏈的區塊高度），會全部列出

## 使用方法

1. 直接用瀏覽器打開 `index.html`，或開啟線上版本 https://ilovemagicker.github.io/crypto-explorer-links/。
2. 貼上交易哈希、地址、區塊高度或瀏覽器連結。
3. 點選產生的連結，會在新分頁開啟對應的區塊瀏覽器。

本機測試：

```bash
node test.js
```

## 限制

- 只產生連結，不查詢交易是否存在、是否成功或金額。
- 辨識依據是格式（長度、字元、部分校驗和），無法保證輸入一定屬於判斷出的區塊鏈。
- 以太坊連結預設指向以太坊主網瀏覽器，不包含其他 EVM 鏈（例如 Arbitrum、Polygon）。
- 比特幣 Base58 地址只檢查解碼長度，完整校驗和請用地址格式檢查工具。

## 檔案

- `index.html`：頁面
- `links.js`：辨識與連結產生邏輯
- `test.js`：Node 測試
