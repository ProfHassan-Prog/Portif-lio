import { ProductRepository, CartService } from "./model.js";
import { View } from "./view.js";

let PRODUCTS = [];

async function boot() {
  PRODUCTS = await ProductRepository.getAll();

  View.renderCatalog(PRODUCTS);

  View.onAddToCart((productId, qty) => {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;
    CartService.add(product, qty);
    sync();
  });

  View.onCartAction((action, productId, value) => {
    if (action === "inc") CartService.inc(productId);
    if (action === "dec") CartService.dec(productId);
    if (action === "remove") CartService.remove(productId);
    if (action === "set") CartService.setQty(productId, value);
    sync();
  });

  View.onSummaryAction({
    onFinalize() {
      const { total } = CartService.totals();
      alert(`Compra finalizada! Total: R$ ${total.toFixed(2)}`);
      CartService.clear();
      sync();
    },
    onClear() { CartService.clear(); sync(); }
  });

  sync();
}

function sync() {
  View.renderCart(CartService.list());
  View.renderSummary(CartService.totals());
}

boot();
