"use client";
import React, { useEffect, useState } from 'react';
import { authFetch } from '@/lib/auth-client';

const App = () => {
  const [allowNewAccount, setAllowNewAccount] = useState(true);
  const [allowPasswordReset, setAllowPasswordReset] = useState(true);
  const [graceDays, setGraceDays] = useState('50');
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<any>(null);

  useEffect(()=>{ (async()=>{ 
    try { 
      const res = await authFetch('/api/admin/settings'); 
      if (res.ok) { 
        const data = await res.json();
        setSettings(data);
        setAllowNewAccount(data.allowNewAccount ?? true);
        setAllowPasswordReset(data.allowPasswordReset ?? true);
        setGraceDays(String(data.graceDays ?? 50));
      } 
    } catch {} 
  })() },[])

  const saveSetting = async (key:string, value:any)=>{
    try {
      setSaving(true);
      const res = await authFetch('/api/admin/settings', { 
        method: 'PATCH', 
        body: JSON.stringify({ [key]: value }) 
      });
      if (res.ok) {
        const updated = await res.json();
        setSettings(updated);
      }
    } catch {} finally { setSaving(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 sm:p-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-8">
          Admin Settings
        </h1>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Account restriction
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 bg-white rounded-xl shadow-sm mb-4 border border-gray-200">
            <div className="flex-1 mb-4 sm:mb-0">
              <p className="text-lg font-medium text-gray-900 leading-tight">
                Allow creating new account
              </p>
              <p className="text-sm text-gray-500 mt-1 max-w-lg">
                By default, any user visiting GLOXAD can create an account
              </p>
            </div>
            <button
              onClick={() => { const v = !allowNewAccount; setAllowNewAccount(v); saveSetting('allowNewAccount', v); }}
              className={`relative inline-flex flex-shrink-0 h-6 w-11 border-2 transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-full ${
                allowNewAccount ? 'bg-blue-600 border-transparent' : 'bg-gray-200 border-gray-200'
              }`}
            >
              <span className="sr-only">Allow creating new account</span>
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 ${
                  allowNewAccount ? 'translate-x-5' : 'translate-x-0'
                }`}
              ></span>
            </button>
          </div>

          {/* Setting: Allow resetting password */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="flex-1 mb-4 sm:mb-0">
              <p className="text-lg font-medium text-gray-900 leading-tight">
                Allow resetting password
              </p>
              <p className="text-sm text-gray-500 mt-1 max-w-lg">
                Allow user to reset their password
              </p>
            </div>
            <button
              onClick={() => { const v = !allowPasswordReset; setAllowPasswordReset(v); saveSetting('allowPasswordReset', v); }}
              className={`relative inline-flex flex-shrink-0 h-6 w-11 border-2 transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-full ${
                allowPasswordReset ? 'bg-blue-600 border-transparent' : 'bg-gray-200 border-gray-200'
              }`}
            >
              <span className="sr-only">Allow resetting password</span>
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 ${
                  allowPasswordReset ? 'translate-x-5' : 'translate-x-0'
                }`}
              ></span>
            </button>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Account Deletion
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="flex-1 mb-4 sm:mb-0">
              <p className="text-lg font-medium text-gray-900 leading-tight">
                Grace Delay
              </p>
              <p className="text-sm text-gray-500 mt-1 max-w-lg">
                This is the numbers of days without a login after which an account schedule for deletion is permanently deleted
              </p>
            </div>
            {/* Input field for grace delay */}
            <input
              type="text"
              value={graceDays}
              onChange={(e)=>{ setGraceDays(e.target.value); }}
              onBlur={()=> saveSetting('graceDays', graceDays)}
              className="w-full sm:w-24 px-4 py-2 border-2 border-indigo-400 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
            />
          </div>
        </section>
      </div>
    </div>
  );
};

export default App;
