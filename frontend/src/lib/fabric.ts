import * as grpc from '@grpc/grpc-js';
import { connect, hash, signers, Gateway, Contract, Network } from '@hyperledger/fabric-gateway';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const channelName = process.env.FABRIC_CHANNEL || 'mychannel';
const chaincodeName = process.env.FABRIC_CHAINCODE || 'basic';
const mspId = 'Org1MSP';

// Root directory that contains test-network or network and organizations
const fabricRoot = process.env.FABRIC_ROOT || process.env.FABRIC_SAMPLES || path.resolve(process.cwd(), '..', '..', 'hyperledger');
const orgDomain = process.env.FABRIC_ORG || 'org1.example.com';
const userName = process.env.FABRIC_USER || 'User1@org1.example.com';
const peerName = process.env.FABRIC_PEER || 'peer0.org1.example.com';

const subdirs = [process.env.FABRIC_SUBDIR || 'test-network', 'network'];

async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function resolveFirst(candidates: string[], type: 'file' | 'dir', missingMsg: string): Promise<string> {
  for (const c of candidates) {
    if (await pathExists(c)) return c;
  }
  throw new Error(`${missingMsg}. Tried: ${candidates.join(', ')}. FABRIC_ROOT=${fabricRoot}`);
}

async function getTlsCertPath(): Promise<string> {
  if (process.env.TLS_CERT_PATH) return process.env.TLS_CERT_PATH;
  const candidates = subdirs.map((sub) =>
    path.resolve(
      fabricRoot,
      sub,
      'organizations',
      'peerOrganizations',
      orgDomain,
      'peers',
      peerName,
      'tls',
      'ca.crt',
    ),
  );
  return resolveFirst(candidates, 'file', 'TLS CA certificate not found');
}

async function getKeyDir(): Promise<string> {
  if (process.env.KEY_DIRECTORY_PATH) return process.env.KEY_DIRECTORY_PATH;
  const candidates = subdirs.map((sub) =>
    path.resolve(
      fabricRoot,
      sub,
      'organizations',
      'peerOrganizations',
      orgDomain,
      'users',
      userName,
      'msp',
      'keystore',
    ),
  );
  return resolveFirst(candidates, 'dir', 'User keystore directory not found');
}

async function getCertDir(): Promise<string> {
  if (process.env.CERT_DIRECTORY_PATH) return process.env.CERT_DIRECTORY_PATH;
  const candidates = subdirs.map((sub) =>
    path.resolve(
      fabricRoot,
      sub,
      'organizations',
      'peerOrganizations',
      orgDomain,
      'users',
      userName,
      'msp',
      'signcerts',
    ),
  );
  return resolveFirst(candidates, 'dir', 'User signcerts directory not found');
}

async function newGrpcConnection() {
  const tlsCertPath = await getTlsCertPath();
  const tlsRootCert = await fs.readFile(tlsCertPath);
  const tlsCredentials = grpc.credentials.createSsl(tlsRootCert);
  return new grpc.Client('localhost:7051', tlsCredentials, {
    'grpc.ssl_target_name_override': peerName,
  });
}

async function getFirstDirFileName(dirPath: string) {
  const files = await fs.readdir(dirPath);
  const file = files[0];
  if (!file) throw new Error(`No files in directory: ${dirPath}`);
  return path.join(dirPath, file);
}

async function newIdentity() {
  const certDir = await getCertDir();
  const certPath = await getFirstDirFileName(certDir);
  const credentials = await fs.readFile(certPath);
  return { mspId, credentials };
}

async function newSigner() {
  const keyDir = await getKeyDir();
  const keyPath = await getFirstDirFileName(keyDir);
  const privateKeyPem = await fs.readFile(keyPath);
  const privateKey = crypto.createPrivateKey(privateKeyPem);
  return signers.newPrivateKeySigner(privateKey);
}

export async function getGateway(): Promise<Gateway> {
  const client = await newGrpcConnection();
  const gateway = connect({
    client,
    identity: await newIdentity(),
    signer: await newSigner(),
    hash: hash.sha256,
    evaluateOptions: () => ({ deadline: Date.now() + 5000 }),
    endorseOptions: () => ({ deadline: Date.now() + 15000 }),
    submitOptions: () => ({ deadline: Date.now() + 5000 }),
    commitStatusOptions: () => ({ deadline: Date.now() + 60000 }),
  });
  return gateway;
}

export async function getContract(): Promise<Contract> {
  const gateway = await getGateway();
  const network: Network = gateway.getNetwork(channelName);
  return network.getContract(chaincodeName);
}
