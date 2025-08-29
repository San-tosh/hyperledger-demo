'use client';
import { useState } from 'react';

export default function HomePage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (data.success) {
      window.location.href = '/dashboard';
    } else {
      alert(data.message || 'Login failed');
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white p-6 rounded shadow space-y-4">
        <h1 className="text-xl font-semibold">Login</h1>
        <input className="border rounded p-2 w-full" placeholder="Username" value={username} onChange={(e)=>setUsername(e.target.value)} />
        <input className="border rounded p-2 w-full" type="password" placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} />
        <button className="bg-blue-600 text-white px-4 py-2 rounded w-full">Sign in</button>
      </form>
    </main>
  );
}
