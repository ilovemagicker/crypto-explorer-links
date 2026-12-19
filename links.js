// Crypto Explorer Links — 核心邏輯（瀏覽器與 Node 共用），只產生連結，不發出任何請求
(function (root) {
  'use strict';

  const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  function base58Length(str) {
    if (!str.length) return -1;
    let n = 0n;
    for (const ch of str) { const v = B58.indexOf(ch); if (v < 0) return -1; n = n * 58n + BigInt(v); }
    let len = 0; while (n > 0n) { len++; n >>= 8n; }
    for (const ch of str) { if (ch === '1') len++; else break; }
    return len;
  }
  const CHARSET = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
  function polymod(values) {
    const GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
    let chk = 1;
    for (const v of values) { const b = chk >>> 25; chk = ((chk & 0x1ffffff) << 5) ^ v; for (let i = 0; i < 5; i++) if ((b >>> i) & 1) chk ^= GEN[i]; }
    return chk >>> 0;
  }
  function bech32Ok(a) {
    a = a.toLowerCase();
    const pos = a.lastIndexOf('1'); if (pos < 1) return false;
    const hrp = a.slice(0, pos); const vals = [];
    for (const c of a.slice(pos + 1)) { const v = CHARSET.indexOf(c); if (v < 0) return false; vals.push(v); }
    const ex = []; for (const c of hrp) ex.push(c.charCodeAt(0) >> 5); ex.push(0); for (const c of hrp) ex.push(c.charCodeAt(0) & 31);
    const pm = polymod(ex.concat(vals));
    return pm === 1 || pm === 0x2bc830a3;
  }

  const EXPLORERS = {
    btc: {
      tx: [['mempool.space', 'https://mempool.space/tx/'], ['Blockstream', 'https://blockstream.info/tx/'], ['Blockchain.com', 'https://www.blockchain.com/explorer/transactions/btc/']],
      block: [['mempool.space', 'https://mempool.space/block/'], ['Blockstream', 'https://blockstream.info/block/'], ['Blockchain.com', 'https://www.blockchain.com/explorer/blocks/btc/']],
      address: [['mempool.space', 'https://mempool.space/address/'], ['Blockstream', 'https://blockstream.info/address/'], ['Blockchain.com', 'https://www.blockchain.com/explorer/addresses/btc/']],
    },
    evm: {
      tx: [['Etherscan', 'https://etherscan.io/tx/'], ['Blockscout', 'https://eth.blockscout.com/tx/'], ['OKLink', 'https://www.oklink.com/eth/tx/']],
      address: [['Etherscan', 'https://etherscan.io/address/'], ['Blockscout', 'https://eth.blockscout.com/address/'], ['OKLink', 'https://www.oklink.com/eth/address/']],
      block: [['Etherscan', 'https://etherscan.io/block/'], ['Blockscout', 'https://eth.blockscout.com/block/']],
    },
    sol: {
      tx: [['Solscan', 'https://solscan.io/tx/'], ['Solana Explorer', 'https://explorer.solana.com/tx/'], ['SolanaFM', 'https://solana.fm/tx/']],
      address: [['Solscan', 'https://solscan.io/account/'], ['Solana Explorer', 'https://explorer.solana.com/address/'], ['SolanaFM', 'https://solana.fm/address/']],
      block: [['Solscan', 'https://solscan.io/block/'], ['Solana Explorer', 'https://explorer.solana.com/block/']],
    },
  };

  function fromUrl(s) {
    // 如果貼上的是瀏覽器連結，取出最後一段
    const m = /^https?:\/\/[^\s]+$/i.exec(s);
    if (!m) return s;
    try {
      const u = new URL(s);
      const parts = (u.pathname + (u.hash.includes('/') ? u.hash.slice(u.hash.indexOf('/')) : '')).split('/').filter(Boolean);
      return parts.length ? decodeURIComponent(parts[parts.length - 1]) : s;
    } catch (e) { return s; }
  }

  function analyze(input) {
    let s = String(input || '').trim();
    if (!s) return { ok: false, empty: true, error: '請輸入交易哈希或地址' };
    const words = s.split(/\s+/);
    if (words.length >= 12) return { ok: false, secret: true, error: '輸入看起來像助記詞。請不要在任何網頁輸入助記詞或私鑰。' };
    s = fromUrl(s).trim();
    const matches = [];
    const add = (chain, kind, label, value) => matches.push({ chain, kind, label, value });

    // EVM
    if (/^0x[0-9a-fA-F]{64}$/.test(s)) add('evm', 'tx', '以太坊／EVM 交易哈希', s);
    else if (/^0x[0-9a-fA-F]{40}$/.test(s)) add('evm', 'address', '以太坊／EVM 地址', s);
    else if (/^0x[0-9a-fA-F]+$/.test(s)) return { ok: false, error: '以 0x 開頭，但長度不是 EVM 地址（40）或交易哈希（64）的長度，實際為 ' + (s.length - 2) };

    // Bitcoin / 其他 64 位十六進位
    const hex64 = /^(0x)?[0-9a-fA-F]{64}$/.test(s);
    if (hex64 && !/^0x/.test(s)) {
      add('btc', 'tx', '比特幣交易 ID（txid）', s.toLowerCase());
      add('btc', 'block', '比特幣區塊哈希', s.toLowerCase());
    }
    if (/^\d{1,9}$/.test(s)) {
      add('btc', 'block', '比特幣區塊高度', s);
      add('evm', 'block', '以太坊區塊高度', s);
      add('sol', 'block', 'Solana slot', s);
    }
    if (/^(bc1|tb1)[02-9ac-hj-np-z]{6,87}$/i.test(s) && bech32Ok(s)) add('btc', 'address', '比特幣隔離見證地址', s.toLowerCase());
    else if (/^[13mn2][1-9A-HJ-NP-Za-km-z]{24,34}$/.test(s) && base58Length(s) === 25) add('btc', 'address', '比特幣地址', s);

    // Solana
    if (/^[1-9A-HJ-NP-Za-km-z]{80,90}$/.test(s) && base58Length(s) === 64) add('sol', 'tx', 'Solana 交易簽名', s);
    else if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s) && base58Length(s) === 32 && !matches.some((m) => m.chain === 'btc')) add('sol', 'address', 'Solana 地址', s);

    if (!matches.length) return { ok: false, error: '無法辨識輸入。支援比特幣、以太坊（EVM）和 Solana 的交易哈希、地址與區塊。' };
    return {
      ok: true,
      input: s,
      matches: matches.map((m) => Object.assign({}, m, {
        links: EXPLORERS[m.chain][m.kind].map(([name, base]) => ({ name, url: base + encodeURIComponent(m.value) })),
      })),
    };
  }

  const api = { analyze, base58Length, EXPLORERS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ExplorerLinks = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
