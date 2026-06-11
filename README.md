# Athlete Game Day AI Coach

Simple hackathon MVP: a Node.js + React web app that generates athlete game day plans, stores every request/result in an audit log, and can run with OCI Generative AI plus Oracle Autonomous Database when configured.

## Features

- `GET /` AthleteIQ-style landing page
- `GET /signup` athlete signup/onboarding flow
- `GET /athletes` saved athlete plan cards
- `GET /plans/:auditId` persistent athlete plan detail page
- `GET /audit` audit log viewer
- `GET /health` returns `OK`
- Deterministic fallback AI plan when OCI Generative AI is not configured
- Autonomous Database audit log when `ADB_JDBC_URL`, `ADB_USERNAME`, and `ADB_PASSWORD` are present
- In-memory audit log fallback for local demos with three seeded athlete plans
- Docker image exposes port `8080`
- GitHub Actions workflow builds the image and pushes to OCIR

## Local Run

Prerequisites: Node.js 20+.

```bash
npm install
npm install --prefix client
npm run build
npm start
```

Open `http://localhost:8080`.

For frontend development with Vite:

```bash
npm install
npm install --prefix client
npm run dev
```

The React dev server runs on `http://localhost:5173` and proxies API calls to `http://localhost:8080`.

## Configuration

No environment variables are required for the demo path.

Set `RUNNING_ON_OCI=true` in OCI Container Instances if you want the UI runtime badge to explicitly show that the container is running on OCI.

### AI Mode

Fallback mode is used unless these OCI Generative AI variables are present:

```bash
OCI_REGION=us-chicago-1
OCI_COMPARTMENT_ID=ocid1.compartment.oc1...
OCI_GENAI_MODEL_ID=cohere.command-r-plus
OCI_TENANCY_OCID=ocid1.tenancy.oc1...
OCI_USER_OCID=ocid1.user.oc1...
OCI_FINGERPRINT=aa:bb:cc:...
OCI_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
```

You can use `OCI_PRIVATE_KEY_PATH` instead of `OCI_PRIVATE_KEY`. Set `OCI_PRIVATE_KEY_PASSPHRASE` if the key is encrypted. Optional overrides: `OCI_GENAI_HOST` and `OCI_GENAI_ENDPOINT`.

### Database Mode

In-memory mode is used unless these Autonomous Database variables are present:

```bash
TNS_ADMIN=/absolute/path/to/wallet
ADB_JDBC_URL=jdbc:oracle:thin:@mydb_high
ADB_USERNAME=ADMIN
ADB_PASSWORD=...
```

The app loads `.env` automatically for local runs. The Node Oracle driver strips the `jdbc:oracle:thin:@` prefix and uses the remaining value as the connect string.

For node-oracledb Thin mode with an Autonomous Database wallet:

1. Unzip the wallet into a local ignored folder such as `wallet/`.
2. Set `TNS_ADMIN` to that wallet folder. The app passes it as both `configDir` for `tnsnames.ora` and `walletLocation` for the wallet PEM.
3. Ensure `wallet/ewallet.pem` exists. If the wallet download only includes `ewallet.p12`, generate the PEM with the wallet password, not the database user password:

   ```bash
   openssl pkcs12 -in wallet/ewallet.p12 -out wallet/ewallet.pem -nodes
   ```

4. If the PEM is encrypted, set `ADB_WALLET_PASSWORD` or `NODE_ORACLEDB_WALLET_PASSWORD`.

`ADB_CONNECT_TIMEOUT_MS` can be set to override the default 12000ms database startup timeout. If the Autonomous Database connection is missing or unavailable, the app keeps running with the in-memory fallback.

`schema.sql` contains the audit table definition. The app also creates the table automatically if it is missing.

## Docker

```bash
docker build -t athlete-game-day-ai-coach .
docker run --rm -p 8080:8080 athlete-game-day-ai-coach
```

With OCI services:

```bash
docker run --rm -p 8080:8080 \
  -e OCI_REGION \
  -e OCI_COMPARTMENT_ID \
  -e OCI_GENAI_MODEL_ID \
  -e OCI_TENANCY_OCID \
  -e OCI_USER_OCID \
  -e OCI_FINGERPRINT \
  -e OCI_PRIVATE_KEY \
  -e ADB_JDBC_URL \
  -e ADB_USERNAME \
  -e ADB_PASSWORD \
  athlete-game-day-ai-coach
```

## GitHub Actions to OCIR

The workflow at `.github/workflows/docker-ocir.yml` builds Docker images on pull requests and pushes to OCIR on `main` pushes.

Configure repository secrets:

- `OCIR_REGION_KEY`: OCIR region key, for example `iad`, `phx`, or `sjc`
- `OCIR_NAMESPACE`: tenancy namespace
- `OCIR_USERNAME`: OCIR username, often `<tenancy-namespace>/<user>`
- `OCIR_AUTH_TOKEN`: auth token for the OCIR user

Optional repository variable:

- `OCIR_REPOSITORY`: repository name, defaults to `athlete-game-day-ai-coach`

## Deploy to OCI Container Instances

1. Push the image to OCIR with the GitHub Actions workflow.
2. In OCI Console, open **Developer Services > Containers & Artifacts > Container Instances**.
3. Create a container instance in the target compartment and VCN/subnet.
4. Select the pushed OCIR image, for example:

   ```text
   iad.ocir.io/<namespace>/athlete-game-day-ai-coach:<github-sha>
   ```

5. Set container port `8080` and expose it through a public IP or load balancer according to your network setup.
6. Add environment variables for OCI Generative AI and Autonomous Database if desired.
7. Deploy and open the public endpoint. `/health` should return `OK`.

## API

- `GET /health` -> `OK`
- `GET /api/status` -> runtime, AI mode, database mode
- `GET /api/athletes` -> saved athlete plan summaries
- `GET /api/plans/:auditId` -> full saved request and generated plan payload
- `POST /api/plan` -> generated plan and audit id
- `GET /api/audit` -> latest 100 audit entries
