"use client";

import { useEffect, useState } from 'react'
import { authFetch } from '@/lib/auth-client'

type User = { id:string; fullName:string; email:string; role:string }

export default function SettingsPage(){
  const [user, setUser] = useState<User | null>(null)
  const [fullName, setFullName] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [emailUpdates, setEmailUpdates] = useState<boolean>(true)
  const [saveCardPref, setSaveCardPref] = useState<boolean>(false)

  useEffect(()=>{ (async()=>{
    try{ const res = await authFetch('/api/users/me'); if(!res.ok) return; const u = await res.json(); setUser(u); setFullName(u.fullName || '');
      if (u.preferencesJson) { try{ const prefs = JSON.parse(u.preferencesJson); if (typeof prefs.emailUpdates === 'boolean') setEmailUpdates(prefs.emailUpdates); if (typeof prefs.saveCard === 'boolean') setSaveCardPref(prefs.saveCard) }catch{} }
    }catch{} })() }, [])
  useEffect(()=>{ try{ const e = localStorage.getItem('ga_email_updates'); if(e!==null) setEmailUpdates(e==='true'); const s = localStorage.getItem('ga_save_card_pref'); if(s!==null) setSaveCardPref(s==='true') }catch{} }, [])
  useEffect(()=>{ try{ localStorage.setItem('ga_email_updates', String(emailUpdates)); localStorage.setItem('ga_save_card_pref', String(saveCardPref)) }catch{} }, [emailUpdates, saveCardPref])

  const save = async ()=>{
    if(!user) return
    try {
      setSaving(true); setMessage(null)
      const payload:any = { fullName, preferences: { emailUpdates, saveCard: saveCardPref } }
      if (password) payload.password = password
      const res = await authFetch('/api/users', { method:'PATCH', body: JSON.stringify(payload) })
      setMessage(res.ok ? 'Saved' : 'Failed to save')
    } catch { setMessage('Failed to save') } finally { setSaving(false) }
  }

  return (
    <>
    <div className="w-full max-w-3xl mx-auto px-6 mt-[70px] mb-10">
      <h1 className="text-2xl font-bold">Settings</h1>
      <div className="mt-6 bg-white border rounded p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm">
            {(user?.fullName || user?.email || 'U').charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-medium">{user?.email || '...'}</p>
            <p className="text-xs text-gray-500">Role: {user?.role || '...'}</p>
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium">Full Name</label>
          <input className="mt-1 w-full border rounded px-3 py-2" value={fullName} onChange={(e)=> setFullName(e.target.value)} placeholder="Your name" />
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium">Change Password</label>
          <input className="mt-1 w-full border rounded px-3 py-2" value={password} onChange={(e)=> setPassword(e.target.value)} placeholder="New password" type="password" />
          <p className="text-xs text-gray-500 mt-1">Leave blank to keep current password.</p>
        </div>
        <div className="mt-6">
          <p className="font-medium">Preferences</p>
          <div className="mt-3 flex items-center gap-2">
            <input id="pref-email" type="checkbox" checked={emailUpdates} onChange={(e)=> setEmailUpdates(e.target.checked)} />
            <label htmlFor="pref-email" className="text-sm">Email me about new courses and updates</label>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input id="pref-card" type="checkbox" checked={saveCardPref} onChange={(e)=> setSaveCardPref(e.target.checked)} />
            <label htmlFor="pref-card" className="text-sm">Save card for faster checkout</label>
          </div>
        </div>
        <div className="mt-4">
          <button type="button" onClick={save} disabled={saving} className="auth-btn">{saving ? 'Saving...' : 'Save Changes'}</button>
          {message && <span className="ml-3 text-sm text-gray-600">{message}</span>}
        </div>
      </div>
    </div>
    </>
  )
}


