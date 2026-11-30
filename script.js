const INSTAGRAM_URL = "https://www.instagram.com/wrapped.luxury_/";
const products = [
  { id: "snack", name: "Signature Snack Bouquet", category: "Bouquets", price: 2499, image: "assets/snack-bouquet.jpg", desc: "A fully customised snack bouquet with personal photo details." },
  { id: "birthday", name: "Birthday Celebration Hamper", category: "Hampers", price: 2999, image: "assets/birthday-hamper.jpg", desc: "A cheerful birthday hamper with treats and a little celebration setup." },
  { id: "midnight", name: "Midnight Surprise Set", category: "Midnight deals", price: 4500, image: "assets/midnight-deal.jpg", desc: "A celebration-ready pairing for a special midnight moment." },
  { id: "plush", name: "The Sweetest Custom Hamper", category: "Customised", price: 3500, image: "assets/customised-hamper.jpg", desc: "A personalised mix of plushies, treats and keepsake details." },
  { id: "choco", name: "Chocolate Bouquet", category: "Chocolate bouquets", price: 2099, image: "assets/chocolate-bouquet.jpg", desc: "A pretty chocolate arrangement for your favourite person." },
  { id: "jewellery", name: "Blush Pink Jewellery Bouquet", category: "Jewellery bouquets", price: 2799, image: "assets/pink_jewellery_bouquet.png", desc: "A blush-wrapped bouquet with pearl details, bangles and jewellery pieces." },
  { id: "eid-jewellery", name: "Eid Gold & Pearl Jewellery Bouquet", category: "Jewellery bouquets", price: 3299, image: "assets/eid_jewellery_bouquet.png", desc: "An Eid-ready bouquet featuring gold-toned jewellery and pearl bangles." },
  { id: "purple-jewellery", name: "Purple Jewellery & Treats Bouquet", category: "Jewellery bouquets", price: 3499, image: "assets/purple_jewellery_gift_bouquet.png", desc: "A purple gift bouquet pairing jewellery and sweet treats." },
  { id: "buldak", name: "Pink Buldak Noodle Bouquet", category: "Bouquets", price: 2499, image: "assets/pink_buldak_noodle_bouquet.png", desc: "A playful pink bouquet filled with Buldak Carbonara noodles." },
  { id: "candy", name: "Candy Crush Bouquet", category: "Candy bouquets", price: 2299, image: "assets/snack-bouquet.jpg", desc: "A colourful treat bouquet made around their favourite snacks." },
  { id: "rose", name: "Rose & Cake Celebration", category: "Midnight deals", price: 4999, image: "assets/midnight-deal.jpg", desc: "A romantic celebration combination with roses and cake." }
];
const categoryHashes = {
  bouquets: "Bouquets",
  hampers: "Hampers",
  midnight: "Midnight deals",
  candy: "Candy bouquets"
};
let activeFilter = "All";

const money = amount => "Rs. " + Number(amount).toLocaleString("en-PK");

function showStorageNotice(message, error) {
  console.error(message, error);
  let notice = document.getElementById("storageNotice");
  if (!notice) {
    notice = document.createElement("p");
    notice.id = "storageNotice";
    notice.className = "storage-notice";
    notice.setAttribute("role", "alert");
    document.body.prepend(notice);
  }
  notice.textContent = message;
}

function getCart() {
  let saved;
  try {
    saved = localStorage.getItem("wlCart");
  } catch (error) {
    showStorageNotice("Your cart is unavailable in this browser. Cart changes may not be saved.", error);
    return [];
  }

  if (!saved) return [];

  let parsed;
  try {
    parsed = JSON.parse(saved);
  } catch (error) {
    showStorageNotice("Your saved cart could not be read. Add an item to start a new cart.", error);
    return [];
  }

  if (!Array.isArray(parsed)) {
    showStorageNotice("Your saved cart has an invalid format. Add an item to start a new cart.", new Error("Cart data must be an array."));
    return [];
  }

  const validItems = parsed.filter(item =>
    item &&
    products.some(product => product.id === item.id) &&
    Number.isSafeInteger(item.qty) &&
    item.qty > 0
  );
  if (validItems.length !== parsed.length) {
    showStorageNotice("Some invalid items in your saved cart were ignored.", new Error("Cart contains invalid items."));
  }
  return validItems;
}

function saveCart(cart) {
  try {
    localStorage.setItem("wlCart", JSON.stringify(cart));
  } catch (error) {
    showStorageNotice("Your cart could not be saved in this browser. Please keep this page open while you enquire.", error);
    return false;
  }
  const notice = document.getElementById("storageNotice");
  if (notice) notice.remove();
  updateCartCount();
  return true;
}

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart-count").forEach(element => {
    element.textContent = count;
  });
}

function addToCart(id, button) {
  if (!products.some(product => product.id === id)) return;
  const cart = getCart();
  const found = cart.find(item => item.id === id);
  if (found) found.qty++;
  else cart.push({ id, qty: 1 });
  const saved = saveCart(cart);

  if (button) {
    const originalText = button.textContent;
    button.textContent = saved ? "Added ✓" : "Could not save";
    setTimeout(() => {
      button.textContent = originalText;
    }, 1000);
  }
}

function productCard(product) {
  return `<article class="product-card">
    <div class="product-image"><img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.onerror=null;this.src='assets/snack-bouquet.jpg'"></div>
    <div class="product-info">
      <span class="product-category">${product.category}</span>
      <h3>${product.name}</h3>
      <p class="product-desc">${product.desc}</p>
      <div class="product-bottom">
        <span class="product-price">${money(product.price)}</span>
        <button class="add-btn" onclick="addToCart('${product.id}', this)">Add to cart +</button>
      </div>
    </div>
  </article>`;
}

function renderFeatured() {
  const element = document.getElementById("featuredProducts");
  if (element) element.innerHTML = products.slice(0, 3).map(productCard).join("");
}

function setFilter(filter) {
  const validFilter = filter === "All" || products.some(product => product.category === filter);
  activeFilter = validFilter ? filter : "All";
  document.querySelectorAll(".filter").forEach(button => {
    button.classList.toggle("active", button.dataset.filter === activeFilter);
  });
  renderCollections();
}

function renderCollections() {
  const element = document.getElementById("collectionProducts");
  if (!element) return;

  const search = document.getElementById("productSearch");
  const query = search ? search.value.trim().toLowerCase() : "";
  const list = products.filter(product =>
    (activeFilter === "All" || product.category === activeFilter) &&
    `${product.name} ${product.category} ${product.desc}`.toLowerCase().includes(query)
  );
  document.getElementById("collectionHeading").textContent = activeFilter === "All" ? "All gifts" : activeFilter;
  document.getElementById("resultCount").textContent = `${list.length} ${list.length === 1 ? "gift" : "gifts"}`;
  element.innerHTML = list.length
    ? list.map(productCard).join("")
    : `<div class="no-results">No gifts found. Try another search or choose a different category.</div>`;
}

function applyCategoryHash() {
  const category = categoryHashes[window.location.hash.slice(1).toLowerCase()];
  if (category) setFilter(category);
}

function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find(entry => entry.id === id);
  if (!item) return;
  item.qty += delta;
  saveCart(cart.filter(entry => entry.qty > 0));
  renderCart();
}

function removeItem(id) {
  saveCart(getCart().filter(item => item.id !== id));
  renderCart();
}

function renderCart() {
  const element = document.getElementById("cartContents");
  if (!element) return;

  const cart = getCart();
  if (!cart.length) {
    element.innerHTML = `<div class="empty-cart">
      <p class="eyebrow">NOTHING WRAPPED JUST YET</p>
      <h2>Your cart is waiting for a little magic.</h2>
      <a class="btn btn-dark" href="collections.html">Explore collections ↗</a>
    </div>`;
    return;
  }

  let total = 0;
  const rows = cart.map(item => {
    const product = products.find(entry => entry.id === item.id);
    if (!product) return "";
    total += product.price * item.qty;
    return `<div class="cart-item">
      <img src="${product.image}" alt="${product.name}">
      <div>
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <span class="product-price">${money(product.price)}</span>
        <div class="quantity">
          <button onclick="changeQty('${product.id}',-1)" aria-label="Decrease ${product.name} quantity">−</button>
          <span>${item.qty}</span>
          <button onclick="changeQty('${product.id}',1)" aria-label="Increase ${product.name} quantity">+</button>
          <button class="remove-btn" onclick="removeItem('${product.id}')">Remove</button>
        </div>
      </div>
      <b class="product-price">${money(product.price * item.qty)}</b>
    </div>`;
  }).join("");

  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  element.innerHTML = `<div class="cart-layout">
    <div>${rows}</div>
    <aside class="cart-summary">
      <h3>Order summary</h3>
      <p><span>Items</span><span>${itemCount}</span></p>
      <p class="total"><span>Estimated total</span><span>${money(total)}</span></p>
      <p>Delivery charges, availability and final pricing will be confirmed on Instagram.</p>
      <button class="btn btn-dark full-btn" onclick="sendCartEnquiry()">Enquire about order ↗</button>
      <p><a class="text-link" href="collections.html">Continue browsing</a></p>
      <div id="cartFormStatus" class="form-status" aria-live="polite"></div>
    </aside>
  </div>`;
}

function sendCartEnquiry() {
  const cart = getCart();
  const lines = cart.map(item => {
    const product = products.find(entry => entry.id === item.id);
    return product ? `${product.name} x ${item.qty} — ${money(product.price * item.qty)}` : "";
  }).filter(Boolean);
  const total = cart.reduce((sum, item) => {
    const product = products.find(entry => entry.id === item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
  const message = `Hello Wrapped Luxury! I'd like to enquire about this order:\n${lines.join("\n")}\nEstimated total: ${money(total)}\nPlease confirm availability and delivery charges.`;
  copyAndOpen(message, document.getElementById("cartFormStatus"));
}

function copyTextFallback(message) {
  const textarea = document.createElement("textarea");
  textarea.value = message;
  textarea.setAttribute("readonly", "");
  textarea.className = "copy-fallback";
  textarea.setAttribute("aria-label", "Enquiry message to copy");
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  return copied;
}

async function copyAndOpen(message, statusElement) {
  const instagramWindow = window.open(INSTAGRAM_URL, "_blank");
  if (instagramWindow) instagramWindow.opener = null;

  let copied = false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(message);
      copied = true;
    } else {
      copied = copyTextFallback(message);
    }
  } catch (error) {
    console.error("Could not copy the enquiry message.", error);
    try {
      copied = copyTextFallback(message);
    } catch (fallbackError) {
      console.error("The clipboard fallback failed.", fallbackError);
    }
  }

  if (!statusElement) return;
  statusElement.textContent = copied
    ? "Your enquiry has been copied. Paste it into the Instagram chat."
    : "Instagram is opening, but the message could not be copied. Copy the text below into the chat.";
  if (!instagramWindow) {
    statusElement.append(" Your browser blocked the new tab. ");
    const link = document.createElement("a");
    link.href = INSTAGRAM_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Open Instagram";
    statusElement.appendChild(link);
  }
  if (!copied) {
    const textarea = document.createElement("textarea");
    textarea.value = message;
    textarea.className = "copy-fallback";
    textarea.setAttribute("aria-label", "Enquiry message to copy");
    statusElement.appendChild(textarea);
  }
}

function toggleMenu() {
  const nav = document.getElementById("mainNav");
  const button = document.querySelector(".menu-toggle");
  if (!nav || !button) return;
  const isOpen = nav.classList.toggle("open");
  button.setAttribute("aria-expanded", String(isOpen));
  button.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  renderFeatured();
  renderCollections();
  renderCart();

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  applyCategoryHash();
  window.addEventListener("hashchange", applyCategoryHash);

  const nav = document.getElementById("mainNav");
  if (nav) {
    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        const menuButton = document.querySelector(".menu-toggle");
        if (menuButton) {
          menuButton.setAttribute("aria-expanded", "false");
          menuButton.setAttribute("aria-label", "Open menu");
        }
      });
    });
  }

  const form = document.getElementById("enquiryForm");
  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      const name = document.getElementById("customerName").value.trim();
      const category = document.getElementById("giftType").value;
      const budget = document.getElementById("budget").value.trim();
      const details = document.getElementById("details").value.trim();
      const message = `Hello Wrapped Luxury!\nName: ${name}\nGift category: ${category}\nBudget: ${budget ? `PKR ${budget}` : "Not specified"}\nDetails: ${details || "I'd like to discuss options."}`;
      copyAndOpen(message, document.getElementById("formStatus"));
    });
  }
});
