import crypto from "node:crypto";
import fs from "node:fs";

function normalizePrivateKey(rawKey) {
  return rawKey.replace(/\\n/g, "\n").trim();
}

export function readPrivateKey(env) {
  if (env.OCI_PRIVATE_KEY) {
    return normalizePrivateKey(env.OCI_PRIVATE_KEY);
  }

  if (env.OCI_PRIVATE_KEY_PATH) {
    return normalizePrivateKey(fs.readFileSync(env.OCI_PRIVATE_KEY_PATH, "utf8"));
  }

  return "";
}

export function signOciRequest({ env, method, path, host, body }) {
  const date = new Date().toUTCString();
  const contentType = "application/json";
  const contentLength = Buffer.byteLength(body);
  const contentHash = crypto.createHash("sha256").update(body).digest("base64");
  const keyId = `${env.OCI_TENANCY_OCID}/${env.OCI_USER_OCID}/${env.OCI_FINGERPRINT}`;
  const privateKey = readPrivateKey(env);

  const signingHeaders = [
    ["date", date],
    ["(request-target)", `${method.toLowerCase()} ${path}`],
    ["host", host],
    ["content-length", String(contentLength)],
    ["content-type", contentType],
    ["x-content-sha256", contentHash]
  ];

  const signingString = signingHeaders.map(([key, value]) => `${key}: ${value}`).join("\n");
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signingString);
  signer.end();
  const signature = signer.sign({
    key: privateKey,
    passphrase: env.OCI_PRIVATE_KEY_PASSPHRASE || undefined
  }, "base64");

  return {
    date,
    host,
    "content-length": String(contentLength),
    "content-type": contentType,
    "x-content-sha256": contentHash,
    authorization: `Signature version="1",keyId="${keyId}",algorithm="rsa-sha256",headers="${signingHeaders.map(([key]) => key).join(" ")}",signature="${signature}"`
  };
}
