import { currencyBRL } from "./model.js";

const $ = (sel) => document.querySelector(sel);

export const View = {
  renderCatalog(products) {
    const el = $("#catalogo");
    if (!products.length) { el.innerHTML = "<p>Nenhum produto.</p>"; return; }

    el.innerHTML = products.map(p => `
      <article class="produto" data-id="${p.id}">
        <img src="${p.imagem}" alt="${p.nome}" width="120" height="90"/>
        <h3>${p.nome}</h3>
        <p>${p.descricao}</p>
        <strong>${currencyBRL(p.preco)}</strong>
        <div>
          <label>Qtd</label>
          <select class="qtd">
            ${[1,2,3,4,5].map(n => `<option value="${n}">${n}</option>`).join("")}
          </select>
          <button data-action="add">Adicionar ao carrinho</button>
        </div>
      </article>
    `).join("");
  },

  renderCart(items) {
    const el = $("#carrinho");
    if (!items.length) { el.innerHTML = "<p>Seu carrinho está vazio.</p>"; return; }

    el.innerHTML = items.map(it => `
      <div class="item" data-id="${it.id}">
        <img src="${it.imagem}" alt="${it.nome}" width="80" height="60"/>
        <strong>${it.nome}</strong>
        <button data-action="dec">-</button>
        <input class="qty" type="number" min="1" value="${it.qty}" />
        <button data-action="inc">+</button>
        <span>Subtotal: <strong>${currencyBRL(it.preco * it.qty)}</strong></span>
        <button data-action="remove">Excluir</button>
      </div>
    `).join("");
  },

  renderSummary({ subtotal, frete, total }) {
    $("#resumo").innerHTML = `
      <p>Subtotal: <strong>${currencyBRL(subtotal)}</strong></p>
      <p>Frete: <strong>${currencyBRL(frete)}</strong></p>
      <p>Total: <strong>${currencyBRL(total)}</strong></p>
      <button id="finalizar">Finalizar compra</button>
      <button id="limpar">Limpar carrinho</button>
    `;
  },

  onAddToCart(handler) {
    $("#catalogo").addEventListener("click", (e) => {
      const btn = e.target.closest('button[data-action="add"]');
      if (!btn) return;
      const card = btn.closest(".produto");
      const id = card.dataset.id;
      const qty = Number(card.querySelector(".qtd").value) || 1;
      handler(id, qty);
    });
  },

  onCartAction(handler) {
    const carrinho = $("#carrinho");

    carrinho.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.closest(".item")?.dataset.id;
      if (!action || !id) return;

      if (action === "inc") handler("inc", id);
      if (action === "dec") handler("dec", id);
      if (action === "remove") handler("remove", id);
    });

    carrinho.addEventListener("change", (e) => {
      if (!e.target.classList.contains("qty")) return;
      const id = e.target.closest(".item").dataset.id;
      const q = Number(e.target.value) || 1;
      handler("set", id, q);
    });
  },

  onSummaryAction({ onFinalize, onClear }) {
    $("#resumo").addEventListener("click", (e) => {
      if (e.target.id === "finalizar") onFinalize?.();
      if (e.target.id === "limpar") onClear?.();
    });
  }
};
