"use client";

import { useEffect, useState } from 'react'
import { authFetch } from '@/lib/auth-client'

export default function NotificationsPage(){
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)
  const [conversations, setConversations] = useState<any[]>([])

  useEffect(()=>{ (async()=>{
    try{
      const res = await authFetch('/api/user/notifications'); const json = await res.json(); if(res.ok) setData(json)
      const conv = await authFetch('/api/messages'); const convJson = await conv.json(); if(conv.ok) setConversations(Array.isArray(convJson)? convJson : [])
    } finally { setLoading(false) }
  })() }, [])

  return (
    <>
    <div className="w-full max-w-3xl mx-auto px-6 mt-[70px] mb-10">
      <h1 className="text-2xl font-bold">Notifications</h1>
      <div className="mt-6 bg-white border rounded p-4">
        {loading ? (<div>Loading...</div>) : !data ? (<div>No data</div>) : (
          <>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm">{data?.user?.initials || 'U'}</div>
              <div>
                <p className="font-medium">{data?.user?.fullName}</p>
                <p className="text-xs text-gray-500">{data?.user?.email}</p>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-sm">Unread messages: <span className="font-semibold">{data?.unreadMessageCount || 0}</span></p>
            </div>
            <div className="mt-6">
              <p className="font-medium">Conversations</p>
              {conversations.length === 0 ? (
                <div className="text-sm text-gray-500 mt-2">No conversations yet.</div>
              ) : (
                <ul className="mt-2 divide-y">
                  {conversations.map((c:any)=>{
                    const partner = c.participantA?.id === data?.user?.id ? c.participantB : c.participantA
                    return (
                      <li key={c.id} className="py-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs">
                            {(partner?.fullName || partner?.email || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{partner?.fullName || 'User'}</p>
                            <p className="text-xs text-gray-500">Updated {new Date(c.updatedAt).toLocaleString()}</p>
                          </div>
                        </div>
                        <a href={`/dashboard/tutor/messages`} className="text-blue-600 text-xs underline">Open</a>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </div>
    </>
  )
}


