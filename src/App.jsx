import { useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useParams } from "react-router-dom";

const products = [
  {
    id: 1, name: "ZX-81 Microcontroller", category: "Boards", price: 4890,
    oldPrice: 5600, discount: 13, stock: 8, isNew: true, featured: true,
    code: "64K-001", image: "▦", tag: "NEW DROP",
    description: "Компактная dev-плата для прототипирования, экспериментов с GPIO и небольших DIY-проектов.",
    specs: { MCU: "RP2040 dual-core", Clock: "133 MHz", Flash: "16 MB", GPIO: "26 pins" }
  },
  {
    id: 2, name: "NEON Matrix 8×8", category: "Displays", price: 1290,
    oldPrice: null, discount: 0, stock: 0, isNew: false, featured: true,
    code: "64K-014", image: "▩", tag: "SOLD OUT",
    description: "Яркий светодиодный матричный модуль для ретро-индикаторов, часов и пиксельных интерфейсов.",
    specs: { LEDs: "64 red", Driver: "MAX7219", Voltage: "5 V", Interface: "SPI" }
  },
  {
    id: 3, name: "GLITCH Audio Kit", category: "Audio", price: 3750,
    oldPrice: 4500, discount: 17, stock: 12, isNew: false, featured: true,
    code: "64K-023", image: "◉", tag: "PRICE DROP",
    description: "Набор для сборки lo-fi аудиоустройства с генератором шума, фильтром и аналоговыми регуляторами.",
    specs: { Output: "Line / Headphone", Power: "9 V DC", Controls: "4 potentiometers", PCB: "FR-4 black" }
  },
  {
    id: 4, name: "SOLDER//PUNK Station", category: "Tools", price: 6290,
    oldPrice: null, discount: 0, stock: 5, isNew: true, featured: false,
    code: "64K-031", image: "⌁", tag: "NEW DROP",
    description: "Компактная паяльная станция с точной регулировкой температуры для мастерской и выездных сборок.",
    specs: { Range: "180–480 °C", Power: "65 W", Display: "OLED", Tips: "T12 compatible" }
  },
  {
    id: 5, name: "Dead Channel Sensor", category: "Modules", price: 890,
    oldPrice: null, discount: 0, stock: 23, isNew: false, featured: false,
    code: "64K-042", image: "⌬", tag: "IN STOCK",
    description: "Модуль датчика света и шума для интерактивных инсталляций и автоматизации.",
    specs: { Sensors: "LDR + microphone", Output: "Analog", Voltage: "3.3–5 V", Size: "20 × 30 mm" }
  },
  {
    id: 6, name: "VOID-64 Breadboard Set", category: "Tools", price: 1590,
    oldPrice: 1890, discount: 16, stock: 3, isNew: false, featured: false,
    code: "64K-064", image: "▤", tag: "LAST UNITS",
    description: "Макетная плата, перемычки и набор базовых компонентов — стартовый комплект для экспериментов.",
    specs: { Board: "830 points", Wires: "65 pcs", Resistors: "30 pcs", Extras: "LED + buttons" }
  }
];

// Число: исходная цена и процент скидки; возвращается числовая цена.
function calculateDiscount(price, percent) {
  return Math.round(price - price * percent / 100);
}

// Строка: форматирование цены с локализованным разделителем разрядов.
function formatPrice(price) {
  return `${new Intl.NumberFormat("ru-RU").format(price)} ₽`;
}

// Объект: статус зависит от остатка и флага новинки.
function getProductStatus(product) {
  if (product.stock <= 0) return { label: "OUT OF STOCK", className: "status--out" };
  if (product.isNew === true) return { label: "JUST RELEASED", className: "status--new" };
  if (product.stock < 5) return { label: "LOW STOCK", className: "status--low" };
  return { label: "AVAILABLE", className: "status--available" };
}

// Строка: короткое описание ограничивается 92 символами.
function getShortDescription(description) {
  return description.length > 92 ? `${description.slice(0, 89).trim()}...` : description;
}

function Header({ cartCount }) {
  return <header className="topbar">
    <div className="topbar-inner">
      <Link className="brand" to="/" aria-label="64k Ohm — на главную"><span className="brand-mark">64k</span><span className="brand-name">OHM<span className="brand-dot">_</span></span></Link>
      <div className="topbar-status"><span className="pulse" /> SYSTEM ONLINE <span className="topbar-divider">/</span> EST. 1994</div>
      <nav className="main-nav" aria-label="Основная навигация">
        <NavLink to="/" end>INDEX</NavLink>
        <NavLink to="/catalog">WAREHOUSE</NavLink>
        <NavLink to="/contacts">CONTACT</NavLink>
      </nav>
      <Link className="cart-link" to="/order">CART [{cartCount.toString().padStart(2, "0")}]</Link>
    </div>
  </header>;
}

function Footer() {
  return <footer className="footer">
    <div><span className="footer-logo">64k OHM_</span><p>HARDWARE FOR THE CURIOUS.</p></div>
    <p>NO CLOUD. NO MAGIC. JUST CIRCUITS.<br />© 2026 64k Ohm / independent hardware division</p>
    <a href="#top">BACK TO TOP ↑</a>
  </footer>;
}

function ProductCard({ product, onAdd }) {
  const status = getProductStatus(product);
  const price = product.discount > 0 ? calculateDiscount(product.price, product.discount) : product.price;
  return <article className="product-card">
    <div className="product-art">
      <span className="art-code">{product.code}</span>
      <span className="art-symbol" aria-hidden="true">{product.image}</span>
      <span className={`product-tag ${product.discount > 0 ? "tag-sale" : ""}`}>{product.tag}</span>
      <span className="art-grid" aria-hidden="true" />
    </div>
    <div className="product-meta"><span>{product.category.toUpperCase()}</span><span className={status.className}>{status.label}</span></div>
    <h3><Link to={`/product/${product.id}`}>{product.name}</Link></h3>
    <p className="product-description">{getShortDescription(product.description)}</p>
    <div className="card-bottom">
      <div className="price-block"><strong>{formatPrice(price)}</strong>{product.discount > 0 && <del>{formatPrice(product.price)}</del>}</div>
      <button className="add-button" type="button" onClick={() => onAdd(product)} disabled={product.stock <= 0}>ADD +</button>
    </div>
  </article>;
}

function Home({ onAdd }) {
  const featured = products.filter((product) => product.featured);
  return <>
    <main id="top">
      <section className="hero shell">
        <div className="hero-copy">
          <p className="eyebrow"><span>///</span> INDEPENDENT DIY ELECTRONICS</p>
          <h1>BUILD<br /><em>YOUR</em><br />OWN <span>REALITY.</span></h1>
          <p className="hero-text">Компоненты, платы и инструменты для тех, кто предпочитает собирать, паять и взламывать самостоятельно.</p>
          <div className="hero-actions"><Link className="button button-primary" to="/catalog">ENTER THE WAREHOUSE <span>↗</span></Link><a className="text-link" href="#manifesto">READ THE MANIFESTO ↓</a></div>
        </div>
        <div className="hero-visual" aria-label="Декоративная схема печатной платы">
          <div className="visual-top"><span>FIG. 01 — MAINBOARD</span><span>REV. 2.6</span></div>
          <div className="chip"><span>64K</span><small>OHM / CORE</small></div>
          <div className="circuit circuit-a" /><div className="circuit circuit-b" /><div className="circuit circuit-c" />
          <span className="visual-cross cross-a">+</span><span className="visual-cross cross-b">+</span>
          <div className="visual-bottom"><span>VCC +5.00V</span><span>GND // 0001</span></div>
        </div>
        <div className="hero-index">[ 001 — 006 ]</div>
      </section>

      <section className="ticker" aria-label="Сообщение магазина"><div>DIY OR DIE <span>✳</span> NO DRM HARDWARE <span>✳</span> KEEP THE SCENE ALIVE <span>✳</span> DIY OR DIE <span>✳</span> NO DRM HARDWARE <span>✳</span></div></section>

      <section className="shell section-block" id="manifesto">
        <div className="section-heading"><div><p className="eyebrow">01 / THE PHILOSOPHY</p><h2>NOT JUST<br /><em>ANOTHER</em> STORE.</h2></div><p className="section-intro">Мы — цифровая мастерская на стыке DIY-культуры, раннего интернета и hardware hacking. Здесь ценят открытые схемы, понятные спецификации и право чинить свои вещи.</p></div>
        <div className="manifesto-grid">
          <div className="manifesto-number">64<span>K</span></div>
          <div><h3>THE UNDERGROUND<br />IS STILL ALIVE.</h3><p>Эстетика BBS, демосцены и старых компьютерных журналов — не декорация, а напоминание: технологии становятся интереснее, когда ты понимаешь, как они устроены.</p></div>
          <div className="manifesto-stamp">OPEN<br />HARDWARE<br /><b>/// 1994</b></div>
        </div>
      </section>

      <section className="shell section-block" id="featured">
        <div className="section-title-row"><div><p className="eyebrow">02 / SELECTED HARDWARE</p><h2>FRESH <em>PACKAGES.</em></h2></div><Link className="text-link" to="/catalog">VIEW ALL ITEMS ↗</Link></div>
        <div className="product-grid">{featured.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}</div>
      </section>

      <section className="terminal-band shell">
        <div><p className="eyebrow">/// TRANSMISSION INCOMING</p><h2>STAY IN THE<br /><em>LOOP.</em></h2></div>
        <div><p>Новые платы, редкие компоненты и заметки из мастерской. Без спама — только полезный сигнал.</p><Link to="/contacts" className="button button-outline">OPEN CHANNEL ↗</Link></div>
      </section>
    </main>
  </>;
}

function Catalog({ onAdd }) {
  const [category, setCategory] = useState("ALL");
  const [query, setQuery] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const categories = ["ALL", ...new Set(products.map((product) => product.category.toUpperCase()))];
  const filtered = useMemo(() => products.filter((product) => {
    const matchesCategory = category === "ALL" || product.category.toUpperCase() === category;
    const matchesQuery = product.name.toLowerCase().includes(query.toLowerCase()) || product.code.toLowerCase().includes(query.toLowerCase());
    const matchesStock = !availableOnly || product.stock > 0;
    return matchesCategory && matchesQuery && matchesStock;
  }), [category, query, availableOnly]);
  return <main className="shell page-content" id="top">
    <p className="eyebrow">WAREHOUSE / DIRECTORY 0001—0006</p>
    <div className="page-heading"><h1>THE <em>WAREHOUSE.</em></h1><p>Компоненты и инструменты. Выбирай железо — остальное зависит от тебя.</p></div>
    <div className="catalog-controls">
      <label className="search-label">SEARCH DATABASE<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Название или код..." /></label>
      <label className="stock-filter"><input type="checkbox" checked={availableOnly} onChange={(event) => setAvailableOnly(event.target.checked)} /> IN STOCK ONLY</label>
    </div>
    <div className="filter-row" aria-label="Категории товаров">{categories.map((item) => <button key={item} type="button" className={category === item ? "filter-chip active" : "filter-chip"} onClick={() => setCategory(item)}>{item}</button>)}</div>
    <p className="result-count">FOUND: {filtered.length.toString().padStart(2, "0")} ITEM(S)</p>
    {filtered.length > 0 ? <div className="product-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}</div> : <div className="empty-state">NO SIGNAL. Попробуйте изменить параметры поиска.</div>}
  </main>;
}

function ProductDetail({ onAdd }) {
  const { id } = useParams();
  const product = products.find((item) => item.id === Number(id));
  if (!product) return <main className="shell page-content"><h1>404 / ITEM NOT FOUND</h1><Link to="/catalog" className="text-link">← BACK TO WAREHOUSE</Link></main>;
  const status = getProductStatus(product);
  const price = product.discount > 0 ? calculateDiscount(product.price, product.discount) : product.price;
  return <main className="shell page-content" id="top">
    <p className="eyebrow"><Link to="/catalog">WAREHOUSE</Link> / {product.code}</p>
    <div className="detail-layout">
      <div className="detail-art"><span>{product.code}</span><b aria-hidden="true">{product.image}</b><small>64K OHM / HARDWARE DIVISION</small></div>
      <div className="detail-info"><p className="eyebrow">PRODUCT FILE // {product.id.toString().padStart(3, "0")}</p><h1>{product.name}</h1><p>{product.description}</p><span className={`status-pill ${status.className}`}>{status.label}</span><div className="detail-price"><strong>{formatPrice(price)}</strong>{product.discount > 0 && <del>{formatPrice(product.price)}</del>}</div><button className="button button-primary" type="button" onClick={() => onAdd(product)} disabled={product.stock <= 0}>ADD TO CART +</button><p className="microcopy">SKU: {product.code} / STOCK: {product.stock} PCS</p></div>
    </div>
    <section className="spec-section"><p className="eyebrow">TECHNICAL DATA / REV. 01</p><h2>SPECIFICATIONS.</h2><dl className="spec-list">{Object.entries(product.specs).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl></section>
  </main>;
}

function Order({ cart, onRemove, onClear }) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", topic: "Заказ товара", comment: "", agreement: false });
  const total = cart.reduce((sum, item) => sum + (item.discount > 0 ? calculateDiscount(item.price, item.discount) : item.price), 0);
  function handleSubmit(event) {
    event.preventDefault();
    if (!form.agreement || form.name.trim().length < 2) return;
    setSubmitted(true);
    onClear();
  }
  return <main className="shell page-content" id="top">
    <p className="eyebrow">CHECKOUT / TRANSMISSION FORM</p><div className="page-heading"><h1>PLACE AN <em>ORDER.</em></h1><p>Оставь координаты, и мы свяжемся с тобой по поводу сборки.</p></div>
    <div className="order-layout"><section className="cart-panel"><h2>YOUR CART [{cart.length.toString().padStart(2, "0")}]</h2>{cart.length === 0 ? <p className="empty-cart">Корзина пуста. <Link to="/catalog">Вернуться в каталог ↗</Link></p> : cart.map((item) => <div className="cart-row" key={item.id}><div><b>{item.name}</b><small>{item.code}</small></div><strong>{formatPrice(item.discount > 0 ? calculateDiscount(item.price, item.discount) : item.price)}</strong><button type="button" onClick={() => onRemove(item.id)} aria-label={`Удалить ${item.name}`}>×</button></div>)}<div className="cart-total"><span>TOTAL</span><strong>{formatPrice(total)}</strong></div></section>
    <form className="order-form" onSubmit={handleSubmit}><h2>CONTACT DATA</h2><label>NAME<input required minLength="2" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>E-MAIL<input required type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label>SUBJECT<select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}><option>Заказ товара</option><option>Консультация</option><option>Вопрос по компонентам</option></select></label><label>MESSAGE<textarea rows="4" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="Что собираешь?" /></label><label className="agreement"><input type="checkbox" required checked={form.agreement} onChange={(e) => setForm({ ...form, agreement: e.target.checked })} /> I AGREE TO THE DATA PROCESSING</label><button className="button button-primary" type="submit">SEND TRANSMISSION ↗</button>{submitted && <p className="success-message" role="status">TRANSMISSION SENT. Спасибо! Это демонстрационная форма — заказ не отправлен на сервер.</p>}</form></div>
  </main>;
}

function Contacts() {
  return <main className="shell page-content" id="top"><p className="eyebrow">CONTACT / ESTABLISH CONNECTION</p><div className="page-heading"><h1>OPEN <em>CHANNEL.</em></h1><p>Есть вопрос по платам, совместимости или DIY-сборке? Напиши нам.</p></div><div className="contact-grid"><div className="contact-card"><span>01 / E-MAIL</span><h2>MAIL NODE</h2><a href="mailto:hello@64kohm.example">hello@64kohm.example</a></div><div className="contact-card"><span>02 / COMMUNITY</span><h2>BBS / FORUM</h2><p>COMMUNITY NODE — COMING SOON</p></div><div className="contact-card"><span>03 / LOCATION</span><h2>WORKSHOP</h2><p>Independent hardware lab<br />Online / Worldwide</p></div></div><p className="contact-note">64k Ohm — учебный демонстрационный проект. Контактные данные и оформление заказа являются макетом.</p></main>;
}

export default function App() {
  const [cart, setCart] = useState([]);
  function addToCart(product) {
    setCart((current) => [...current, product]);
  }
  function removeFromCart(id) {
    setCart((current) => {
      const index = current.findIndex((item) => item.id === id);
      return index < 0 ? current : current.filter((_, itemIndex) => itemIndex !== index);
    });
  }
  return <><Header cartCount={cart.length} /><Routes>
    <Route path="/" element={<Home onAdd={addToCart} />} />
    <Route path="/catalog" element={<Catalog onAdd={addToCart} />} />
    <Route path="/product/:id" element={<ProductDetail onAdd={addToCart} />} />
    <Route path="/order" element={<Order cart={cart} onRemove={removeFromCart} onClear={() => setCart([])} />} />
    <Route path="/contacts" element={<Contacts />} />
    <Route path="*" element={<main className="shell page-content"><h1>404 / NOT FOUND</h1><Link to="/">RETURN TO INDEX ↗</Link></main>} />
  </Routes><Footer /></>;
}