"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const createApp = require("../final");
const catalogs = require("../catalogs");

async function start(t) {
  const server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  return (url, method = "GET", data) => fetch("http://127.0.0.1:" + server.address().port + url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
}

for (const c of catalogs) {
  const base = "/" + c.slug;
  const api = "/api" + base;
  const input = c.examples[0];

  test(c.title + "の追加・取得・編集・削除とID管理", async t => {
    const request = await start(t);
    const before = await (await request(api)).json();
    assert.equal(before.length, c.examples.length);
    const added = await request(api, "POST", { ...input, id: 1, other: "ignored" });
    assert.equal(added.status, 201);
    const record = await added.json();
    assert.deepEqual(record, { id: before.length + 1, ...input });
    const url = api + "/" + record.id;
    assert.deepEqual(await (await request(url)).json(), record);
    const edited = { ...c.examples[1], [c.name]: "変更後" };
    const update = await request(url, "PUT", { ...edited, id: 99 });
    assert.equal(update.status, 200);
    assert.deepEqual(await update.json(), { id: record.id, ...edited });
    assert.match(await (await request(base + "/" + record.id)).text(), /変更後/);
    const deletion = await request(url, "DELETE");
    assert.equal(deletion.status, 204);
    assert.equal(await deletion.text(), "");
    assert.deepEqual(await (await request(api)).json(), before);
    for (const method of ["GET", "PUT", "DELETE"]) {
      assert.equal((await request(url, method, method === "PUT" ? input : undefined)).status, 404);
    }
    await request(api + "/2", "DELETE");
    assert.deepEqual(await (await request(api + "/3")).json(), before[2]);
    const next = await (await request(api, "POST", input)).json();
    assert.equal(next.id, record.id + 1);
    for (const other of catalogs.filter(o => o.slug !== c.slug)) {
      const rows = await (await request("/api/" + other.slug)).json();
      assert.deepEqual(rows, other.examples.map((row, i) => ({ id: i + 1, ...row })));
    }
    const restart = await start(t);
    assert.deepEqual(await (await restart(api)).json(), before);
  });

  test(c.title + "の入力条件とエラー時のデータ保持", async t => {
    const request = await start(t);
    const initial = await (await request(api)).json();
    for (const key of Object.keys(c.fields)) {
      const values = key === c.rating ? [0, 6, 1.5, "3", null] : ["", "　 ", null, 5, "あ".repeat(key === c.name ? 61 : 501)];
      for (const value of values) {
        const bad = { ...input, [key]: value };
        for (const res of [await request(api, "POST", bad), await request(api + "/1", "PUT", bad)]) {
          assert.equal(res.status, 400);
          assert.equal((await res.json()).field, key);
        }
      }
    }
    assert.deepEqual(await (await request(api)).json(), initial);
    if (c.rating) {
      for (const n of [1, 5]) assert.equal((await request(api, "POST", { ...input, [c.rating]: n })).status, 201);
    }
  });

  test(c.title + "の5画面、削除確認、空の一覧", async t => {
    const request = await start(t);
    for (const suffix of ["", "/new", "/1", "/1/edit", "/1/delete"]) {
      const res = await request(base + suffix);
      assert.equal(res.status, 200, suffix);
      assert.match(await res.text(), /<html lang="ja">/);
    }
    for (const suffix of ["/0", "/999/edit", "/not-found/delete"]) {
      assert.equal((await request(base + suffix)).status, 404);
    }
    const rows = await (await request(api)).json();
    assert.equal(rows.length, c.examples.length);
    for (const row of rows) await request(api + "/" + row.id, "DELETE");
    assert.deepEqual(await (await request(api)).json(), []);
    assert.match(await (await request(base)).text(), /まだ登録がありません/);
  });
}

test("トップページ、静的ファイル、入力された文字列の表示", async t => {
  const request = await start(t);
  assert.match((await request("/")).url, /\/bad-foods$/);
  for (const c of catalogs) {
    assert.doesNotMatch(await (await request("/" + c.slug)).text(), /<img\b/);
  }
  for (const file of ["final.css", "final-client.js"]) {
    assert.equal((await request("/zukan/" + file)).status, 200);
  }
  await request("/api/inventions/1", "PUT", { ...catalogs[2].examples[0], name: "<試作> & 予備" });
  for (const suffix of ["", "/1", "/1/edit", "/1/delete"]) {
    assert.match(await (await request("/inventions" + suffix)).text(), /&lt;試作&gt; &amp; 予備/);
  }
});
