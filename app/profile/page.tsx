"use client";

import { useEffect, useState } from 'react'
import { authFetch } from '@/lib/auth-client'

type User = { id:string; fullName:string; email:string; role:string; avatar?:string }

export default function ProfilePage(){
  const [user, setUser] = useState<User | null>(null)
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(()=>{ (async()=>{ try{ const res = await authFetch('/api/users/me'); if(!res.ok) return; const u = await res.json(); setUser(u); setName(u.fullName || '');
      let prefAvatar: string | null = null;
      try{ if (u.preferencesJson) { const prefs = JSON.parse(u.preferencesJson); if (typeof prefs.avatar === 'string') prefAvatar = prefs.avatar } }catch{}
      setAvatar(prefAvatar); setPreview(prefAvatar)
    }catch{} })() }, [])

  const onAvatarChange = (file?: File)=>{
    if(!file) return; const reader = new FileReader(); reader.onload = ()=> setPreview(String(reader.result)); reader.readAsDataURL(file)
  }
  const save = async ()=>{
    try{ setSaving(true); await authFetch('/api/users', { method:'PATCH', body: JSON.stringify({ fullName: name, preferences: { avatar: preview } }) }) } finally { setSaving(false) }
  }

  return (
    <>
    <div className="w-full max-w-3xl mx-auto px-6 mt-[70px] mb-10">
      <h1 className="text-2xl font-bold">Profile</h1>
      <div className="mt-6 bg-white border rounded p-4">
        <div className="flex items-center gap-3">
          {preview ? (
            <img src={preview} className="w-12 h-12 rounded-full object-cover" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center text-base">{(user?.fullName || user?.email || 'U').charAt(0).toUpperCase()}</div>
          )}
          <div>
            <p className="font-medium">{user?.fullName || '...'}</p>
            <p className="text-xs text-gray-500">{user?.email || '...'}</p>
          </div>
        </div>
        <div className="mt-3">
          <label className="text-sm font-medium">Avatar</label>
          <input type="file" accept="image/*" className="mt-1 block" onChange={(e)=> onAvatarChange(e.target.files?.[0] || undefined)} />
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium">Display Name</label>
          <input className="mt-1 w-full border rounded px-3 py-2" value={name} onChange={(e)=> setName(e.target.value)} placeholder="Your name" />
        </div>
        <div className="mt-4">
          <button type="button" onClick={save} disabled={saving} className="auth-btn">{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </div>
    </div>
    </>
  )
}


