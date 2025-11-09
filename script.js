// script.js - UI glue for BLUE SHOP (client)
import { registerUser, loginUser, getCurrentUser } from './supabase.js';

// mobile menu
const menuBtn = document.getElementById('menuBtn');
const sideMenu = document.getElementById('sideMenu');
const closeMenu = document.getElementById('closeMenu');
if(menuBtn) menuBtn.addEventListener('click', ()=> sideMenu.classList.toggle('show'));
if(closeMenu) closeMenu.addEventListener('click', ()=> sideMenu.classList.remove('show'));

// load products (public read via anon key)
async function loadProducts(){
  const grid = document.getElementById('productGrid');
  if(!grid) return;
  grid.innerHTML = 'กำลังโหลด...';
  try{
    const res = await fetch('https://vwpvhrgpnpdjxdmjzxea.supabase.co/rest/v1/products?select=*&order=created_at.desc', {
      headers: { 'apikey': 'sb_publishable_rgbvb5S9a2vki_qKF7t9bw_3VWEVocj' }
    });
    if(!res.ok){ grid.innerHTML = '<div class="card">ไม่พบสินค้า</div>'; return; }
    const data = await res.json();
    grid.innerHTML = '';
    data.forEach(p=>{
      const el = document.createElement('div');
      el.className = 'product-card';
      el.innerHTML = `<img src="${p.image_url||'https://placehold.co/600x400?text=No+Image'}" alt="${p.name}" style="width:100%;height:140px;object-fit:cover;border-radius:8px"><h4>${p.name}</h4><p class="muted">${p.description||''}</p><p>฿${p.price||0}</p><div style="margin-top:8px"><a class="btn outline" href="${p.link_url||'#'}" target="_blank">ดู / ซื้อ</a></div>`;
      grid.appendChild(el);
    });
  }catch(e){
    grid.innerHTML = '<div class="card">เกิดข้อผิดพลาด</div>';
  }
}
loadProducts();

// login page handler
const btnLogin = document.getElementById('btnLogin');
if(btnLogin){
  btnLogin.addEventListener('click', async ()=>{
    const name = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const msg = document.getElementById('msg');
    msg.textContent='';
    const res = await loginUser({ name, password });
    if(res.ok) location.href='index.html';
    else { msg.textContent = 'ล็อกอินไม่สำเร็จ: ' + (res.error || ''); msg.style.color='#b91c1c'; }
  });
}

// register handler
const btnRegister = document.getElementById('btnRegister');
if(btnRegister){
  btnRegister.addEventListener('click', async ()=>{
    const name = document.getElementById('regUser').value.trim();
    const p = document.getElementById('regPass').value;
    const p2 = document.getElementById('regPass2').value;
    const phone = document.getElementById('regPhone').value.trim();
    const regMsg = document.getElementById('regMsg');
    regMsg.textContent='';
    if(!name || !p){ regMsg.textContent='กรอกข้อมูลให้ครบ'; regMsg.style.color='#b91c1c'; return; }
    if(p!==p2){ regMsg.textContent='รหัสผ่านไม่ตรงกัน'; regMsg.style.color='#b91c1c'; return; }
    const res = await registerUser({ name, password:p, phone });
    if(res.ok){ regMsg.textContent='สมัครสมาชิกสำเร็จ! ไปหน้าล็อกอิน...'; regMsg.style.color='green'; setTimeout(()=>location.href='login.html',900); }
    else { regMsg.textContent = 'ลงทะเบียนไม่สำเร็จ: ' + (res.error||''); regMsg.style.color='#b91c1c'; }
  });
}

// admin page actions call backend (Replit) for secure writes
const API_ROOT = ""; // set to your Replit backend URL if you deploy server

if(document.getElementById('addProduct')){
  document.getElementById('addProduct').addEventListener('click', async ()=>{
    const name = document.getElementById('p_name').value.trim();
    const price = Number(document.getElementById('p_price').value)||0;
    const desc = document.getElementById('p_desc').value.trim();
    const image = document.getElementById('p_image').value.trim();
    const link = document.getElementById('p_link').value.trim();
    const msg = document.getElementById('adminMsg');
    msg.textContent='';
    const cur = JSON.parse(localStorage.getItem('bl_user')||'null');
    if(!cur || cur.role!=='admin'){ msg.textContent='สิทธิ์ไม่เพียงพอ'; msg.style.color='#b91c1c'; return; }
    // call backend if available, else try direct (requires DB write permission via anon key)
    try{
      if(API_ROOT){
        const r = await fetch(API_ROOT + '/admin/addProduct', {
          method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name, price, description:desc, image_url:image, link_url:link })
        });
        const jr = await r.json();
        if(!jr.ok) throw new Error(jr.error||'ไม่สำเร็จ');
        msg.textContent='เพิ่มสินค้าเรียบร้อย'; msg.style.color='green'; loadProducts(); loadAdminProducts();
      } else {
        // direct insert (will only work if RLS allows anon insert)
        const res = await fetch('https://vwpvhrgpnpdjxdmjzxea.supabase.co/rest/v1/products', {
          method:'POST',
          headers: { 'apikey': 'sb_publishable_rgbvb5S9a2vki_qKF7t9bw_3VWEVocj', 'Content-Type':'application/json', 'Prefer':'return=minimal' },
          body: JSON.stringify({ name, price, description:desc, image_url:image, link_url:link })
        });
        if(!res.ok) throw new Error('insert failed');
        msg.textContent='เพิ่มสินค้าเรียบร้อย (direct)'; msg.style.color='green'; loadProducts(); loadAdminProducts();
      }
    }catch(e){ msg.textContent='ผิดพลาด: '+e.message; msg.style.color='#b91c1c'; }
  });
  document.getElementById('refreshProducts').addEventListener('click', ()=> loadAdminProducts());
}

async function loadAdminProducts(){
  const el = document.getElementById('adminProducts');
  if(!el) return;
  el.innerHTML = 'กำลังโหลด...';
  try{
    const res = await fetch('https://vwpvhrgpnpdjxdmjzxea.supabase.co/rest/v1/products?select=*&order=created_at.desc', {
      headers:{ 'apikey': 'sb_publishable_rgbvb5S9a2vki_qKF7t9bw_3VWEVocj' }
    });
    const data = await res.json();
    el.innerHTML='';
    data.forEach(p=>{
      const div = document.createElement('div');
      div.style.display='flex';div.style.justifyContent='space-between';div.style.alignItems='center';div.style.padding='8px 0';
      div.innerHTML = `<div><strong>${p.name}</strong><div class="small muted">฿${p.price} • ${p.link_url||''}</div></div><div><button class="btn outline" data-id="${p.id}" data-action="del">ลบ</button></div>`;
      el.appendChild(div);
    });
    el.querySelectorAll('button[data-action="del"]').forEach(btn=>btn.addEventListener('click', async ()=>{
      if(!confirm('ลบสินค้านี้?')) return;
      const id = btn.getAttribute('data-id');
      try{
        if(API_ROOT){
          const r = await fetch(API_ROOT + '/admin/deleteProduct/' + id, { method:'DELETE' });
          const jr = await r.json();
          if(!jr.ok) throw new Error(jr.error||'fail');
        } else {
          const r = await fetch('https://vwpvhrgpnpdjxdmjzxea.supabase.co/rest/v1/products?id=eq.'+id, {
            method:'DELETE', headers:{ 'apikey':'sb_publishable_rgbvb5S9a2vki_qKF7t9bw_3VWEVocj' }
          });
          if(!r.ok) throw new Error('delete failed');
        }
        loadAdminProducts(); loadProducts();
      }catch(e){ alert('ลบไม่สำเร็จ: '+e.message); }
    }));
  }catch(e){ el.innerHTML='ไม่พบสินค้า'; }
}
loadAdminProducts();
