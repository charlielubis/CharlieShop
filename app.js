import * as THREE from "three";

const products = [
  {id:1,name:"Headphone Studio Pro",category:"Elektronik",price:1299000,rating:4.9,reviews:128,emoji:"🎧",badge:"BEST SELLER"},
  {id:2,name:"Sneakers Urban Flex",category:"Fashion",price:879000,rating:4.8,reviews:94,emoji:"👟",badge:"TRENDING"},
  {id:3,name:"Smart Watch Active",category:"Elektronik",price:1599000,rating:4.9,reviews:212,emoji:"⌚",badge:"NEW"},
  {id:4,name:"Lampu Meja Aura",category:"Rumah",price:349000,rating:4.7,reviews:76,emoji:"💡",badge:""},
  {id:5,name:"Backpack Explorer",category:"Fashion",price:529000,rating:4.8,reviews:63,emoji:"🎒",badge:"POPULAR"},
  {id:6,name:"Camera Mini 4K",category:"Elektronik",price:2199000,rating:4.9,reviews:51,emoji:"📷",badge:"LIMITED"},
  {id:7,name:"Yoga Mat Comfort",category:"Olahraga",price:229000,rating:4.6,reviews:88,emoji:"🧘",badge:""},
  {id:8,name:"Sunglasses Retro",category:"Aksesoris",price:189000,rating:4.7,reviews:142,emoji:"🕶️",badge:"HOT"},
  {id:9,name:"Mechanical Keyboard",category:"Elektronik",price:749000,rating:4.9,reviews:107,emoji:"⌨️",badge:""},
  {id:10,name:"Ceramic Vase Set",category:"Rumah",price:279000,rating:4.6,reviews:45,emoji:"🏺",badge:""},
  {id:11,name:"Running Bottle",category:"Olahraga",price:99000,rating:4.5,reviews:39,emoji:"🥤",badge:""},
  {id:12,name:"Minimal Wallet",category:"Aksesoris",price:159000,rating:4.8,reviews:81,emoji:"👛",badge:""}
];
const rupiah = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
let activeFilter="Semua", searchTerm="", cart=[], wishlist=new Set();
const $ = s => document.querySelector(s);
const productGrid=$("#productGrid"), emptyState=$("#emptyState");

function renderProducts(){
  let list=products.filter(p=>(activeFilter==="Semua"||p.category===activeFilter)&&(`${p.name} ${p.category}`).toLowerCase().includes(searchTerm));
  const sort=$("#sortSelect").value;
  if(sort==="low") list.sort((a,b)=>a.price-b.price);
  if(sort==="high") list.sort((a,b)=>b.price-a.price);
  if(sort==="rating") list.sort((a,b)=>b.rating-a.rating);
  productGrid.innerHTML=list.map(p=>`
    <article class="product-card" data-id="${p.id}">
      <div class="product-image">
        ${p.badge?`<span class="product-badge">${p.badge}</span>`:""}
        <button class="wish-btn ${wishlist.has(p.id)?"active":""}" data-wish="${p.id}" aria-label="Tambah ke favorit">${wishlist.has(p.id)?"♥":"♡"}</button>
        <span class="product-emoji">${p.emoji}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h3 class="product-name">${p.name}</h3>
        <div class="product-rating">★ ${p.rating} <span>(${p.reviews} ulasan)</span></div>
        <div class="product-bottom"><strong class="product-price">${rupiah(p.price)}</strong><button class="add-btn" data-add="${p.id}" aria-label="Tambah ${p.name} ke keranjang">+</button></div>
      </div>
    </article>`).join("");
  emptyState.hidden=list.length!==0;
}
function showToast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove("show"),2200)}
function updateCart(){
  $("#cartCount").textContent=cart.reduce((s,i)=>s+i.qty,0);
  $("#cartSubtotal").textContent=rupiah(cart.reduce((s,i)=>s+i.price*i.qty,0));
  $("#cartItems").innerHTML=cart.length?cart.map(i=>`
    <div class="cart-row"><div class="cart-thumb">${i.emoji}</div><div><strong>${i.name}</strong><small>${rupiah(i.price)}</small><div class="qty-control"><button data-qty="${i.id}" data-change="-1">−</button><span>${i.qty}</span><button data-qty="${i.id}" data-change="1">+</button></div></div><button class="remove" data-remove="${i.id}" aria-label="Hapus">×</button></div>`).join(""):`<div class="cart-empty">Keranjangmu masih kosong.<br><span>Yuk temukan produk favoritmu.</span></div>`;
}
function addToCart(id){const p=products.find(x=>x.id===id);const item=cart.find(x=>x.id===id);item?item.qty++:cart.push({...p,qty:1});updateCart();showToast(`${p.name} ditambahkan ke keranjang`)}
function openCart(open){$("#cartDrawer").classList.toggle("open",open);$("#drawerBackdrop").classList.toggle("open",open);$("#cartDrawer").setAttribute("aria-hidden",String(!open));document.body.style.overflow=open?"hidden":""}

productGrid.addEventListener("click",e=>{
  const add=e.target.closest("[data-add]"); if(add)addToCart(Number(add.dataset.add));
  const wish=e.target.closest("[data-wish]");if(wish){const id=Number(wish.dataset.wish);wishlist.has(id)?wishlist.delete(id):wishlist.add(id);renderProducts();showToast(wishlist.has(id)?"Ditambahkan ke favorit":"Dihapus dari favorit")}
});
$("#cartItems").addEventListener("click",e=>{
  const q=e.target.closest("[data-qty]");if(q){const item=cart.find(x=>x.id===Number(q.dataset.qty));item.qty+=Number(q.dataset.change);if(item.qty<=0)cart=cart.filter(x=>x.id!==item.id);updateCart()}
  const r=e.target.closest("[data-remove]");if(r){cart=cart.filter(x=>x.id!==Number(r.dataset.remove));updateCart()}
});
$("#cartToggle").addEventListener("click",()=>openCart(true));
$("#closeCart").addEventListener("click",()=>openCart(false));
$("#drawerBackdrop").addEventListener("click",()=>openCart(false));
$("#checkoutBtn").addEventListener("click",()=>showToast(cart.length?"Checkout demo — integrasikan payment gateway untuk transaksi nyata":"Keranjang masih kosong"));
$("#searchForm").addEventListener("submit",e=>{e.preventDefault();searchTerm=$("#searchInput").value.trim().toLowerCase();renderProducts();$("#products").scrollIntoView({behavior:"smooth"})});
$("#searchInput").addEventListener("input",()=>{if(!$("#searchInput").value){searchTerm="";renderProducts()}});
$("#sortSelect").addEventListener("change",renderProducts);
$("#filterRow").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;document.querySelectorAll(".filter-chip").forEach(x=>x.classList.toggle("active",x===b));renderProducts()});
document.querySelectorAll(".category-nav [data-filter]").forEach(a=>a.addEventListener("click",()=>{activeFilter=a.dataset.filter;document.querySelectorAll(".filter-chip").forEach(x=>x.classList.toggle("active",x.dataset.filter===activeFilter));renderProducts()}));
$("#wishlistNav").addEventListener("click",()=>{activeFilter="Semua";searchTerm="";$("#searchInput").value="";renderProducts();productGrid.querySelectorAll(".product-card").forEach(card=>{if(!wishlist.has(Number(card.dataset.id)))card.remove()});emptyState.hidden=productGrid.children.length!==0;$("#products").scrollIntoView({behavior:"smooth"});showToast("Menampilkan produk favorit")});
$("#loginBtn").addEventListener("click",()=>showToast("Demo login — hubungkan ke sistem autentikasi"));
$("#newsletterForm").addEventListener("submit",e=>{e.preventDefault();showToast("Terima kasih sudah berlangganan!");e.target.reset()});
renderProducts();updateCart();

// 3D featured carousel: transforms cards in a responsive perspective carousel.
let slideIndex=0;
const slides=[...document.querySelectorAll(".feature-slide")], dots=[...document.querySelectorAll("#carouselDots button")];
function setSlide(i){slideIndex=(i+slides.length)%slides.length;slides.forEach((s,n)=>{const d=n-slideIndex;s.style.transform=window.innerWidth>700?`translateZ(${n===slideIndex?28:-35}px) rotateY(${d*7}deg) scale(${n===slideIndex?1:.94})`:"";s.style.filter=n===slideIndex?"brightness(1)":"brightness(.72)"});dots.forEach((d,n)=>d.classList.toggle("active",n===slideIndex));if(window.innerWidth<=700){const track=$("#featuredCarousel");track.style.transform=`translateX(${-slideIndex*293}px)`}}
$("#carouselPrev").addEventListener("click",()=>setSlide(slideIndex-1));
$("#carouselNext").addEventListener("click",()=>setSlide(slideIndex+1));
dots.forEach((d,i)=>d.addEventListener("click",()=>setSlide(i)));
window.addEventListener("resize",()=>setSlide(slideIndex));setSlide(0);

// Three.js product sculpture: interactive metallic sphere with floating rings.
const stage=$("#three-stage");
let scene,camera,renderer,orb,ringGroup,rafId;
function initThree(){
  if(!stage||!window.WebGLRenderingContext)return;
  scene=new THREE.Scene();
  camera=new THREE.PerspectiveCamera(38,stage.clientWidth/stage.clientHeight,.1,100);
  camera.position.set(0,0,6);
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  renderer.setSize(stage.clientWidth,stage.clientHeight);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  stage.appendChild(renderer.domElement);
  scene.add(new THREE.AmbientLight(0xffffff,1.5));
  const key=new THREE.DirectionalLight(0xc9f7ff,3);key.position.set(3,4,5);scene.add(key);
  const purple=new THREE.PointLight(0x9a83ff,22,12);purple.position.set(-3,-1,2);scene.add(purple);
  const geometry=new THREE.SphereGeometry(1.05,64,64);
  const material=new THREE.MeshPhysicalMaterial({color:0x9ca8c5,metalness:.82,roughness:.18,clearcoat:1,clearcoatRoughness:.1});
  orb=new THREE.Mesh(geometry,material);scene.add(orb);
  ringGroup=new THREE.Group();
  [1.38,1.55].forEach((r,i)=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.025,12,120),new THREE.MeshStandardMaterial({color:i?0xb7f36b:0x9a83ff,metalness:.8,roughness:.2}));ring.rotation.x=i?.9:1.25;ring.rotation.y=i*.7;ringGroup.add(ring)});
  scene.add(ringGroup);
  const smallGeo=new THREE.SphereGeometry(.09,20,20);
  for(let i=0;i<9;i++){const m=new THREE.Mesh(smallGeo,new THREE.MeshStandardMaterial({color:i%2?0xb7f36b:0xffffff,metalness:.6,roughness:.2}));const a=i/9*Math.PI*2;m.position.set(Math.cos(a)*1.8,Math.sin(a)*1.1,Math.sin(a*2)*.5);ringGroup.add(m)}
  let pointerX=0,pointerY=0;
  stage.addEventListener("pointermove",e=>{const r=stage.getBoundingClientRect();pointerX=((e.clientX-r.left)/r.width-.5)*.8;pointerY=((e.clientY-r.top)/r.height-.5)*.6});
  const clock=new THREE.Clock();
  function animate(){rafId=requestAnimationFrame(animate);const t=clock.getElapsedTime();orb.rotation.y=t*.35+pointerX;orb.rotation.x=Math.sin(t*.4)*.16+pointerY;ringGroup.rotation.y=-t*.22+pointerX*.4;ringGroup.rotation.x=Math.sin(t*.3)*.12;renderer.render(scene,camera)}
  animate();
  const resize=new ResizeObserver(()=>{if(!stage.clientWidth)return;camera.aspect=stage.clientWidth/stage.clientHeight;camera.updateProjectionMatrix();renderer.setSize(stage.clientWidth,stage.clientHeight)});
  resize.observe(stage);
}
initThree();
window.addEventListener("beforeunload",()=>{cancelAnimationFrame(rafId);renderer?.dispose()});
