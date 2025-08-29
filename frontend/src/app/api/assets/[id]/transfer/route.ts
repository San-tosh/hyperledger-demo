import { NextRequest, NextResponse } from 'next/server';
import { getContract } from '@/lib/fabric';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { newOwner } = await req.json();
    if (!newOwner) return NextResponse.json({ success: false, message: 'newOwner required' }, { status: 400 });
    const contract = await getContract();
    await contract.submitTransaction('TransferAsset', params.id, newOwner);
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, message: e.message }, { status: 500 });
  }
}
