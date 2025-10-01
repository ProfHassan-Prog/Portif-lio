
export class Product {
  constructor({ id, nome, descricao, preco, imagem, estoque }) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.preco = Number(preco);
    this.imagem = imagem || "";
    this.estoque = Number(estoque ?? 0);
  }
}

export class CartItem {
  constructor(product, qty = 1) {
    this.id = product.id;
    this.nome = product.nome;
    this.preco = product.preco;
    this.imagem = product.imagem;
    this.qty = Number(qty);
  }
  get total() { return this.preco * this.qty; }
}

export const currencyBRL = (v) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const ProductRepository = {
  async getAll() {
    try {
      const res = await fetch("./modulos/produto.json");
      const data = await res.json();
      return data.map(obj => new Product(obj));
    } catch (e) {
      console.warn("Falha ao carregar produto.json, usando fallback embutido.");
      const fallback = [
        { id:"furadeira-makita", nome:"Furadeira Makita 18V", descricao:"Furadeira/parafusadeira a bateria.", preco:1800, imagem:"https://via.placeholder.com/120x90?text=Makita", estoque:8 },
        { id:"serra-circular", nome:"Serra Circular 1400W", descricao:"Corte preciso em madeira.", preco:650, imagem:"https://via.placeholder.com/120x90?text=Serra", estoque:12 },
        { id:"lixadeira-orbital", nome:"Lixadeira Orbital", descricao:"Acabamento fino.", preco:280, imagem:"https://via.placeholder.com/120x90?text=Lixa", estoque:20 }
      ];
      return fallback.map(obj => new Product(obj));
    }
  }
};

const CART_KEY = "cart-v1";

function readCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}
function saveCart(items) { localStorage.setItem(CART_KEY, JSON.stringify(items)); }

export const CartService = {
  list() { return readCart(); },

  add(product, qty = 1) {
    const items = readCart();
    const i = items.findIndex(it => it.id === product.id);
    if (i >= 0) items[i].qty += qty;
    else items.push(new CartItem(product, qty));
    saveCart(items);
    return items;
  },

  setQty(productId, qty) {
    const q = Math.max(1, Number(qty) || 1);
    const items = readCart();
    const i = items.findIndex(it => it.id === productId);
    if (i >= 0) { items[i].qty = q; saveCart(items); }
    return items;
  },

  inc(productId) {
    const items = readCart();
    const i = items.findIndex(it => it.id === productId);
    if (i >= 0) { items[i].qty += 1; saveCart(items); }
    return items;
  },

  dec(productId) {
    const items = readCart();
    const i = items.findIndex(it => it.id === productId);
    if (i >= 0) { items[i].qty = Math.max(1, items[i].qty - 1); saveCart(items); }
    return items;
  },

  remove(productId) {
    const items = readCart().filter(it => it.id !== productId);
    saveCart(items);
    return items;
  },

  clear() { saveCart([]); return []; },

  totals() {
    const items = readCart();
    const subtotal = items.reduce((acc, it) => acc + it.preco * it.qty, 0);
    const frete = subtotal >= 200 ? 0 : 20; // regra simples para didática
    const total = subtotal + frete;
    return { subtotal, frete, total };
  }
};
