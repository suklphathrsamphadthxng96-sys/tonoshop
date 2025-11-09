// server.js - example backend for Replit (store SERVICE_ROLE_KEY in Secrets)
import express from "express";
import cors from "cors";
import fetch from "node-fetch";

const app = express();
app.use(cors());
app.use(express.json());

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SERVICE_ROLE_KEY; // set in Replit secrets

if(!SUPABASE_URL || !SERVICE_KEY) {
  console.warn('SUPABASE_URL or SERVICE_ROLE_KEY not set in env');
}

// Admin add product (uses service role key)
app.post('/admin/addProduct', async (req, res) => {
  const body = req.body || {};
  try{
    const r = await fetch(`${SUPABASE_URL}/rest/v1/products`, {
      method: 'POST',
      headers: {
        'apikey': SERVICE_KEY,
        'Authorization': `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify([ body ])
    });
    if(!r.ok){
      const tx = await r.text();
      return res.status(500).json({ ok:false, error: tx });
    }
    return res.json({ ok:true });
  }catch(e){ return res.status(500).json({ ok:false, error: e.message }); }
});

// Admin delete product
app.delete('/admin/deleteProduct/:id', async (req, res) => {
  const id = req.params.id;
  try{
    const r = await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${id}`, {
      method: 'DELETE',
      headers: { 'apikey': SERVICE_KEY, 'Authorization': `Bearer ${SERVICE_KEY}` }
    });
    if(!r.ok){ const tx = await r.text(); return res.status(500).json({ ok:false, error:tx }); }
    return res.json({ ok:true });
  }catch(e){ return res.status(500).json({ ok:false, error:e.message }); }
});

// list users (admin)
app.get('/admin/listUsers', async (req, res) => {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/users?select=id,name,phone,role,created_at`, {
      headers: { 'apikey': SERVICE_KEY, 'Authorization': `Bearer ${SERVICE_KEY}` }
    });
    const data = await r.json();
    res.json({ ok:true, users: data });
  } catch(e){ res.status(500).json({ ok:false, error:e.message }); }
});

const port = process.env.PORT || 3000;
app.listen(port, ()=> console.log('Server running on', port));
