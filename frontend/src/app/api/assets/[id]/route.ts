import { NextRequest, NextResponse } from 'next/server';
import { getContract } from '@/lib/fabric';
import { TextDecoder } from 'node:util';

const decoder = new TextDecoder();

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const contract = await getContract();
    const res = await contract.evaluateTransaction('ReadAsset', params.id);
    const jsonStr = decoder.decode(res);
    const asset = JSON.parse(jsonStr);
    return NextResponse.json({ success: true, data: { asset } });
  } catch (e: any) {
    return NextResponse.json({ success: false, message: e.message }, { status: 404 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { color, size, owner, appraisedValue } = await req.json();
    const contract = await getContract();
    await contract.submitTransaction('UpdateAsset', params.id, color, String(size), owner, String(appraisedValue));
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, message: e.message }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const contract = await getContract();
    await contract.submitTransaction('DeleteAsset', params.id);
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, message: e.message }, { status: 500 });
  }
}
