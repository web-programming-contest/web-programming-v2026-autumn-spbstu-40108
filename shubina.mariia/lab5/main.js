class Product {
  constructor(id, name, categories = [], price = 0) {
    this.id = Number(id); this.name = String(name);
    this.categories = [...new Set(categories)]; this.price = Number(price);
  }
  addCategory(category) {
    const value = category.trim();
    if (value && !this.categories.includes(value)) this.categories.push(value);
  }
  removeCategory(category) { this.categories = this.categories.filter(c => c !== category); }
  get categoryCount() { return this.categories.length; }
}
const STORAGE_KEY = "task4_products";
const initial = [
  new Product(1,"Ноутбук",["Электроника","Компьютеры"],850),
  new Product(2,"Мышь",["Электроника","Аксессуары"],25),
  new Product(3,"Книга",["Книги"],15),
  new Product(4,"Наушники",["Электроника","Аксессуары"],75)
];
let products = loadProducts();
function loadProducts(){
  try { const data=JSON.parse(localStorage.getItem(STORAGE_KEY)); return Array.isArray(data)?data.map(p=>new Product(p.id,p.name,p.categories,p.price)):initial; }
  catch { return initial; }
}
function save(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(products)); }
function asyncChange(action){ return new Promise(resolve=>setTimeout(()=>{action();save();render();resolve();},250)); }
function groupByCategory(items){
  return items.reduce((groups,p)=>{p.categories.forEach(c=>(groups[c]??=[]).push(p));return groups;},{});
}
function getUniqueCategories(items){ return [...new Set(items.flatMap(p=>p.categories))].sort(); }
function groupByPrice(items){
  const ranges={"До 50":p=>p.price<50,"50–199":p=>p.price>=50&&p.price<200,"200–499":p=>p.price>=200&&p.price<500,"500 и выше":p=>p.price>=500};
  return Object.fromEntries(Object.entries(ranges).map(([label,test])=>[label,items.filter(test)]));
}
function getProductsByCategory(items,category){return items.filter(p=>p.categories.includes(category));}
function getProductsAbovePrice(items,price){return items.filter(p=>p.price>Number(price));}
const $=id=>document.getElementById(id);
function render(){
  $("products").innerHTML=products.map(p=>`<article class="card"><h3>${escapeHtml(p.name)}</h3><div><b>${p.price.toFixed(2)} €</b></div><div class="chips">${p.categories.map(c=>`<span class="chip">${escapeHtml(c)}</span>`).join("")||'<span class="muted">Категорий нет</span>'}</div><p class="muted">ID: ${p.id} · Категорий: ${p.categoryCount}</p><div class="actions"><button class="danger" onclick="deleteProduct(${p.id})">Удалить товар</button></div></article>`).join("")||'<p class="muted">Товаров пока нет.</p>';
  $("categoryProduct").innerHTML=products.map(p=>`<option value="${p.id}">${escapeHtml(p.name)} (ID ${p.id})</option>`).join("");
  const byCat=groupByCategory(products), byPrice=groupByPrice(products);
  $("analytics").innerHTML=`<h3>Уникальные категории</h3><p>${getUniqueCategories(products).map(escapeHtml).join(", ")||"—"}</p><h3>Товары по категориям</h3>${Object.entries(byCat).map(([c,ps])=>`<p><b>${escapeHtml(c)}:</b> ${ps.map(p=>escapeHtml(p.name)).join(", ")}</p>`).join("")||"<p>—</p>"}<h3>Товары по диапазонам цен</h3>${Object.entries(byPrice).map(([r,ps])=>`<p><b>${r}:</b> ${ps.map(p=>escapeHtml(p.name)).join(", ")||"—"}</p>`).join("")}`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
$("productForm").addEventListener("submit",async e=>{e.preventDefault();const id=Number($("pId").value),name=$("pName").value.trim(),price=Number($("pPrice").value);if(products.some(p=>p.id===id)){alert("Такой ID уже существует.");return;}if(!name||price<0||!Number.isFinite(price))return;await asyncChange(()=>products.push(new Product(id,name,[],price)));e.target.reset();$("status").textContent="Товар добавлен.";});
$("addCategory").onclick=async()=>{const p=products.find(x=>x.id===Number($("categoryProduct").value)),c=$("categoryName").value.trim();if(!p||!c)return;await asyncChange(()=>p.addCategory(c));$("categoryName").value="";$("status").textContent="Категория добавлена.";};
$("removeCategory").onclick=async()=>{const p=products.find(x=>x.id===Number($("categoryProduct").value)),c=$("categoryName").value.trim();if(!p||!c)return;await asyncChange(()=>p.removeCategory(c));$("categoryName").value="";$("status").textContent="Категория удалена (если она существовала).";};
window.deleteProduct=async id=>{await asyncChange(()=>products=products.filter(p=>p.id!==id));$("status").textContent="Товар удалён.";};
$("filterForm").onsubmit=e=>{e.preventDefault();let result=[...products];const c=$("categoryFilter").value.trim(),v=$("priceFilter").value;if(c)result=getProductsByCategory(result,c);if(v!=="")result=getProductsAbovePrice(result,Number(v));$("products").innerHTML=result.map(p=>`<article class="card"><h3>${escapeHtml(p.name)}</h3><b>${p.price.toFixed(2)} €</b><div class="chips">${p.categories.map(c=>`<span class="chip">${escapeHtml(c)}</span>`).join("")}</div><p class="muted">ID: ${p.id}</p><div class="actions"><button class="danger" onclick="deleteProduct(${p.id})">Удалить товар</button></div></article>`).join("")||"<p>Ничего не найдено.</p>";};
$("resetFilter").onclick=()=>{$("categoryFilter").value="";$("priceFilter").value="";render();};
render();
