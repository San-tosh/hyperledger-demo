'use client';
import { useEffect, useState } from 'react';

type Asset = {
  ID: string;
  Color: string;
  Size: number;
  Owner: string;
  AppraisedValue: number;
};

export default function DashboardPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAssets = async () => {
    setLoading(true);
    const res = await fetch('/api/assets');
    const data = await res.json();
    if (data.success) setAssets(data.data.assets);
    setLoading(false);
  };

  useEffect(() => { fetchAssets(); }, []);

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };

  return (
    <main className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Assets</h1>
        <div className="space-x-2">
          <button onClick={fetchAssets} className="px-3 py-2 bg-gray-200 rounded">Refresh</button>
          <button onClick={logout} className="px-3 py-2 bg-red-600 text-white rounded">Logout</button>
        </div>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map((a) => (
            <div key={a.ID} className="bg-white rounded shadow p-4 space-y-2">
              <div className="font-medium">{a.ID}</div>
              <div className="text-sm text-gray-600">Color: {a.Color}</div>
              <div className="text-sm text-gray-600">Size: {a.Size}</div>
              <div className="text-sm text-gray-600">Owner: {a.Owner}</div>
              <div className="text-sm text-gray-600">Value: {a.AppraisedValue}</div>
              <div className="flex gap-2 pt-2">
                <button
                  className="px-2 py-1 bg-blue-600 text-white rounded"
                  onClick={async ()=>{
                    const newOwner = prompt('New owner name/email');
                    if (!newOwner) return;
                    const res = await fetch(`/api/assets/${a.ID}/transfer`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ newOwner })});
                    if (res.ok) fetchAssets();
                  }}
                >Transfer</button>
                <button
                  className="px-2 py-1 bg-yellow-600 text-white rounded"
                  onClick={async ()=>{
                    const color = prompt('Color', a.Color) || a.Color;
                    const size = Number(prompt('Size', String(a.Size)) || a.Size);
                    const owner = a.Owner; // keep same
                    const appraisedValue = Number(prompt('Value', String(a.AppraisedValue)) || a.AppraisedValue);
                    const res = await fetch(`/api/assets/${a.ID}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ color, size, owner, appraisedValue })});
                    if (res.ok) fetchAssets();
                  }}
                >Edit</button>
                <button
                  className="px-2 py-1 bg-red-600 text-white rounded"
                  onClick={async ()=>{
                    const res = await fetch(`/api/assets/${a.ID}`, { method:'DELETE' });
                    if (res.ok) fetchAssets();
                  }}
                >Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded shadow p-4 space-y-2">
        <h2 className="font-semibold">Create Asset</h2>
        <form className="grid md:grid-cols-2 gap-2" onSubmit={async (e)=>{
          e.preventDefault();
          const form = e.target as HTMLFormElement;
          const fd = new FormData(form);
          const payload = {
            id: fd.get('id') as string,
            color: fd.get('color') as string,
            size: Number(fd.get('size')),
            owner: fd.get('owner') as string,
            appraisedValue: Number(fd.get('appraisedValue')),
          };
          const res = await fetch('/api/assets', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
          if (res.ok) { form.reset(); fetchAssets(); }
        }}>
          <input name="id" placeholder="ID" className="border rounded p-2" required />
          <input name="color" placeholder="Color" className="border rounded p-2" required />
          <input name="size" placeholder="Size" type="number" className="border rounded p-2" required />
          <input name="owner" placeholder="Owner" className="border rounded p-2" required />
          <input name="appraisedValue" placeholder="Value" type="number" className="border rounded p-2" required />
          <button className="col-span-full bg-green-600 text-white px-4 py-2 rounded">Create</button>
        </form>
      </div>
    </main>
  );
}
