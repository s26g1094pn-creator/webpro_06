"use strict";

const search = document.querySelector('input[type="search"]');
if (search) {
  const cards = document.querySelectorAll(".card");
  const normalize = text => text.normalize("NFKC").toLowerCase();

  function filter() {
    const term = normalize(search.value.trim());
    let count = 0;
    for (const card of cards) {
      card.hidden = !normalize(card.dataset.text).includes(term);
      if (!card.hidden) count++;
    }
    document.querySelector("#count").textContent = count + "件";
    document.querySelector("#empty").hidden = count !== 0;
  }

  search.addEventListener("input", filter);
  window.addEventListener("pageshow", filter);
}

const form = document.querySelector("form");
if (form) {
  const button = form.querySelector("button");
  const alertBox = form.querySelector('[role="alert"]');
  form.addEventListener("input", () => {
    alertBox.textContent = "";
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    alertBox.textContent = "";
    const { base, id, method } = form.dataset;
    const options = { method };
    if (method !== "DELETE") {
      const data = Object.fromEntries(new FormData(form));
      const rating = form.querySelector('input[type="radio"]:checked');
      if (rating) data[rating.name] = Number(rating.value);
      options.headers = { "Content-Type": "application/json" };
      options.body = JSON.stringify(data);
    }
    try {
      const response = await fetch("/api" + base + (id ? "/" + id : ""), options);
      if (response.status === 204) return location.replace(base);
      const result = await response.json();
      if (response.ok) return location.replace(base + "/" + result.id);
      alertBox.textContent = result.error;
      if (result.field) form.querySelector('[name="' + result.field + '"]').focus();
    } catch {
      alertBox.textContent = "通信できませんでした。サーバーの起動状態を確認してください。";
    }
    button.disabled = false;
  });
}

window.addEventListener("pageshow", event => {
  if (event.persisted) location.reload();
});
