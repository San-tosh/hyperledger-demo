# Hyperledger Fabric Demo

This guide shows how to bring up a local Hyperledger Fabric network and deploy the Asset Transfer (Basic) chaincode using the official test-network scripts.

Reference: Hyperledger Fabric Samples – test-network

- https://github.com/hyperledger/fabric-samples/tree/main/test-network

## Prerequisites

- Git, cURL
- Docker and Docker Compose plugin (docker compose)
- Bash shell (Linux/macOS or WSL2)

Verify tools:

```bash
docker --version
docker compose version
git --version
curl --version
```

## 1) Get Fabric binaries, Docker images, and samples

```bash
./install-fabric.sh d s b
Note: only download if binary does not exist.
```

This downloads Fabric binaries, Docker images, and example networks and chaincode.

## 2) Start the network and create a channel

```bash
cd hyperledger/network
./network.sh up createChannel -ca -c mychannel -s couchdb
```

- `-ca`: use Certificate Authorities
- `-c mychannel`: create channel named `mychannel`
- `-s couchdb`: use CouchDB as state database

When complete, Org1 and Org2 peers and an orderer will be running, and `mychannel` will be created and joined.

## 3) Deploy the Asset Transfer (Basic) chaincode (JavaScript)

```bash
./network.sh deployCC -ccn basic -ccp ../asset-transfer-basic/chaincode-javascript/ -ccl javascript
```

- `-ccn basic`: chaincode name `basic`
- `-ccp ../asset-transfer-basic/chaincode-javascript/`: path to example chaincode
- `-ccl javascript`: chaincode language

The script packages, installs, approves, and commits the chaincode to `mychannel` for both orgs.

## 4) (Optional) Run the sample application

```bash
cd ../asset-transfer-basic/application-javascript
npm install
node app.js
```

Follow the on-screen prompts/logs to submit and evaluate transactions.

## 5) Teardown / Clean up

```bash
cd ../../test-network
./network.sh down
```

This stops and removes the network containers and cleans up generated artifacts.

## 6) Frontend (Next.js) – Run the UI

Configure environment:

```bash
cd frontend
cp ENV.EXAMPLE .env.local
# Update FABRIC_ROOT in .env.local, for example:
# FABRIC_ROOT=/home/<you>/Work/hyperledger-demo/hyperledger
# Ensure FABRIC_CHANNEL=mychannel and FABRIC_CHAINCODE=basic
```

Install dependencies and start dev server:

```bash
npm install
npm run dev
```

Open the app:

- UI: http://localhost:3000
- Login on the home page, then go to /dashboard to manage assets

## Troubleshooting

- If you see x509 or MSP errors, always use the official `network.sh`/`deployCC` scripts to provision valid certs/MSP.
- If ports are busy, stop previous runs first:

```bash
cd hyperledger/network
./network.sh down
```

- Ensure Docker is running and you have the Compose V2 plugin (`docker compose version`).
