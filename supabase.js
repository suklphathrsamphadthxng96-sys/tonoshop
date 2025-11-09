// supabase.js - client helpers (uses your anon key)
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://vwpvhrgpnpdjxdmjzxea.supabase.co";
const SUPABASE_ANON = "sb_publishable_rgbvb5S9a2vki_qKF7t9bw_3VWEVocj";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

// basic sha256 helper
export async function hashPassword(password) {
  const enc = new TextEncoder();
  const data = enc.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer)).map(b=>b.toString(16).padStart(2,'0')).join('');
}

// client-side auth helpers that work with your DB schema (name instead of username)
export async function registerUser({ name, password, phone }){
  if(!name || !password) return { ok:false, error:'invalid input' };
  if(!/^[A-Za-z0-9_]+$/.test(name)) return { ok:false, error:'name must be english only' };
  const { data:exists } = await supabase.from('users').select('id').eq('name', name).limit(1);
  if(exists && exists.length) return { ok:false, error:'name taken' };
  const password_hash = await hashPassword(password);
  const { error } = await supabase.from('users').insert([{ name, password_hash, phone, role:'user' }]);
  if(error) return { ok:false, error: error.message||error };
  return { ok:true };
}

export async function loginUser({ name, password }){
  if(!name || !password) return { ok:false, error:'invalid input' };
  const password_hash = await hashPassword(password);
  const { data, error } = await supabase.from('users').select('id,name,role').eq('name', name).eq('password_hash', password_hash).limit(1);
  if(error) return { ok:false, error: error.message||error };
  if(!data || data.length===0) return { ok:false, error:'invalid credentials' };
  localStorage.setItem('bl_user', JSON.stringify(data[0]));
  return { ok:true, user: data[0] };
}

export function getCurrentUser(){ try{ return JSON.parse(localStorage.getItem('bl_user')); }catch(e){return null;} }
export function logout(){ localStorage.removeItem('bl_user'); }
