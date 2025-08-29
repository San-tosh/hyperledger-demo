import { NextRequest, NextResponse } from 'next/server';
import { getContract } from '@/lib/fabric';
import { TextDecoder } from 'node:util';

const decoder = new TextDecoder();

export async function GET() {
  try {
    const contract = await getContract();
    const res = await contract.evaluateTransaction('GetAllAssets');
    const jsonStr = decoder.decode(res);
    let assets: unknown;
    try {
      assets = JSON.parse(jsonStr);
    } catch {
      // Try to salvage array content if wrapper/logs slipped in
      const start = jsonStr.indexOf('[');
      const end = jsonStr.lastIndexOf(']');
      if (start !== -1 && end !== -1 && end > start) {
        assets = JSON.parse(jsonStr.slice(start, end + 1));
      } else {
        throw new Error(`Malformed JSON from chaincode: ${jsonStr.slice(0, 200)}...`);
      }
    }
    return NextResponse.json({ success: true, data: { assets } });
  } catch (e: any) {
    return NextResponse.json({ success: false, message: e.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { id, color, size, owner, appraisedValue } = await req.json();
    if (!id || !color || size == null || !owner || appraisedValue == null) {
      return NextResponse.json({ success: false, message: 'Missing fields' }, { status: 400 });
    }
    const contract = await getContract();
    await contract.submitTransaction('CreateAsset', id, color, String(size), owner, String(appraisedValue));
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, message: e.message }, { status: 500 });
  }
}
