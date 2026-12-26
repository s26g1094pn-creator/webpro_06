"use strict";

const path = require("node:path");
const express = require("express");
const catalogs = require("./catalogs");

function readInput(catalog, body) {
  const data = {};
  for (const [key, label] of Object.entries(catalog.fields)) {
    const value = body?.[key];
    if (key === catalog.rating) {
      if (!Number.isInteger(value) || value < 1 || value > 5) {
        return { field: key, error: label + "は1〜5の整数を選んでください。" };
      }
      data[key] = value;
    } else {
      const limit = key === catalog.name ? 60 : 500;
      if (typeof value !== "string" || !value.trim() || value.trim().length > limit) {
        return { field: key, error: label + "は1〜" + limit + "文字で入力してください。" };
      }
      data[key] = value.trim();
    }
  }
  return { data };
}

function addCatalog(app, catalog) {
  const base = "/" + catalog.slug;
  const api = "/api" + base;
  const records = catalog.examples.map((item, i) => ({ id: i + 1, ...item }));
  let nextId = records.length + 1;

  function find(id) {
    return records.find(item => String(item.id) === id);
  }

  function page(view) {
    return (req, res) => {
      const item = find(req.params.id);
      if (req.params.id && !item) {
        return res.status(404).render("page", { catalog, base, view: "missing", item: null });
      }
      res.render("page", { catalog, base, view, item, records });
    };
  }

  app.get(base, page("list"));
  app.get(base + "/new", page("form"));
  app.get(base + "/:id", page("detail"));
  app.get(base + "/:id/edit", page("form"));
  app.get(base + "/:id/delete", page("delete"));

  function findRecord(req, res, next) {
    req.record = find(req.params.id);
    if (!req.record) return res.status(404).json({ error: "このデータは見つかりません。一覧に戻ってください。" });
    next();
  }

  function save(req, res) {
    const input = readInput(catalog, req.body);
    if (input.error) return res.status(400).json(input);
    if (req.record) {
      Object.assign(req.record, input.data);
      return res.json(req.record);
    }
    const item = { id: nextId++, ...input.data };
    records.push(item);
    res.status(201).json(item);
  }

  app.get(api, (req, res) => res.json(records));
  app.post(api, save);
  app.get(api + "/:id", findRecord, (req, res) => res.json(req.record));
  app.put(api + "/:id", findRecord, save);
  app.delete(api + "/:id", findRecord, (req, res) => {
    records.splice(records.indexOf(req.record), 1);
    res.status(204).end();
  });
}

function createApp() {
  const app = express();
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "views", "zukan"));
  app.locals.catalogs = catalogs;
  app.use("/zukan", express.static(path.join(__dirname, "public", "zukan")));
  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use("/api", express.json());
  app.get("/", (req, res) => res.redirect("/bad-foods"));
  for (const catalog of catalogs) addCatalog(app, catalog);
  app.use("/api", (req, res) => res.status(404).json({ error: "該当するAPIがありません。" }));
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "JSONの形式が正しくありません。" });
    if (err.type === "entity.too.large") return res.status(413).json({ error: "送信内容が大きすぎます。" });
    next(err);
  });
  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT || 8081);
  const server = createApp().listen(port, "127.0.0.1", () => {
    console.log("よりみち図鑑  http://127.0.0.1:" + server.address().port);
  });
  server.on("error", error => {
    if (error.code !== "EADDRINUSE") throw error;
    console.error(port + "番は使用中です。PORT=8091 npm run final などで変更してください。");
    process.exitCode = 1;
  });
}

module.exports = createApp;
