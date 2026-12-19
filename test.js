// 執行：node test.js
const assert = require('assert');
const l = require('./links.js');
const kinds = (s) => { const r = l.analyze(s); return r.ok ? r.matches.map((m) => m.chain + ':' + m.kind) : 'ERR'; };
const urls = (s, i = 0) => l.analyze(s).matches[i].links.map((x) => x.url);
let n = 0; const eq = (a, b) => { assert.deepStrictEqual(a, b); n++; };

eq(kinds('0x88df016429689c079f3b2f6ad39fa052532c56795b733da78a91ebe6a713944b'), ['evm:tx']);
eq(kinds('0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'), ['evm:address']);
eq(kinds('4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b'), ['btc:tx', 'btc:block']);
eq(kinds('1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa'), ['btc:address']);
eq(kinds('3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy'), ['btc:address']);
eq(kinds('bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4'), ['btc:address']);
eq(kinds('bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0'), ['btc:address']);
eq(kinds('5VERv8NMvzbJMEkV8xnrLkEaWRtSz9CosKDYjCJjBRnbJLgp8uirBgmQpjKhoR4tjF3ZpRzrFmBV6UjKdiSZkQUW'), ['sol:tx']);
eq(kinds('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'), ['sol:address']);
eq(kinds('11111111111111111111111111111111'), ['sol:address']);
eq(kinds('800000'), ['btc:block', 'evm:block', 'sol:block']);
eq(kinds('https://etherscan.io/tx/0x88df016429689c079f3b2f6ad39fa052532c56795b733da78a91ebe6a713944b'), ['evm:tx']);
eq(kinds('https://mempool.space/address/bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4'), ['btc:address']);
eq(kinds('0x1234'), 'ERR');
eq(kinds('abc'), 'ERR');
eq(kinds('bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t5'), 'ERR');
eq(kinds(''), 'ERR');
eq(urls('0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045')[0], 'https://etherscan.io/address/0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045');
eq(urls('4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b')[0], 'https://mempool.space/tx/4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b');
eq(urls('5VERv8NMvzbJMEkV8xnrLkEaWRtSz9CosKDYjCJjBRnbJLgp8uirBgmQpjKhoR4tjF3ZpRzrFmBV6UjKdiSZkQUW')[0], 'https://solscan.io/tx/5VERv8NMvzbJMEkV8xnrLkEaWRtSz9CosKDYjCJjBRnbJLgp8uirBgmQpjKhoR4tjF3ZpRzrFmBV6UjKdiSZkQUW');
eq(l.analyze('abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about').secret, true); n++;
console.log('全部通過：' + n + ' 項');
