import {
  S3Client,
  DeleteObjectsCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";

function getR2Client(): S3Client {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error("Missing R2 credentials in environment variables.");
  }

  const endpoint =
    process.env.R2_ENDPOINT_URL ?? `https://${accountId}.r2.cloudflarestorage.com`;

  return new S3Client({
    region: "auto",
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
    // MinIO (local dev) requires path-style URLs because virtual-hosted-style
    // doesn't resolve on localhost. R2 and AWS S3 also accept path-style, so
    // this is safe to enable unconditionally.
    forcePathStyle: true,
  });
}

const BUCKET = () => {
  const name = process.env.R2_BUCKET_NAME;
  if (!name) throw new Error("R2_BUCKET_NAME is not set.");
  return name;
};

/**
 * Returns a presigned PUT URL for a client to upload a file directly to R2.
 * Expiry defaults to 60 minutes.
 */
export async function getPresignedPutUrl(
  r2Key: string,
  contentType: string,
  expiresIn = 3600
): Promise<string> {
  const client = getR2Client();
  const command = new PutObjectCommand({
    Bucket: BUCKET(),
    Key: r2Key,
    ContentType: contentType,
  });
  return getSignedUrl(client, command, { expiresIn });
}

/**
 * Returns a presigned GET URL for a specific file.
 * Expiry defaults to 72 hours (for soft-copy resend links).
 */
export async function getPresignedGetUrl(
  r2Key: string,
  expiresIn = 259200
): Promise<string> {
  const client = getR2Client();
  const command = new GetObjectCommand({
    Bucket: BUCKET(),
    Key: r2Key,
  });
  return getSignedUrl(client, command, { expiresIn });
}

/**
 * Deletes all objects under a given R2 folder prefix.
 * Used when deleting a session. Phase 1: this is a TODO placeholder.
 */
export async function deleteFolder(prefix: string): Promise<void> {
  // TODO [PHASE 2]: Implement R2 folder deletion.
  // In Phase 1, session DB records are deleted but R2 objects are intentionally
  // NOT removed to prevent accidental data loss. Remove this guard when a
  // proper deletion workflow (confirmation + audit log) is in place.
  console.warn(`[r2] deleteFolder called for prefix "${prefix}" — skipped in Phase 1.`);
}

/**
 * Lists all object keys under a given R2 folder prefix.
 */
export async function listFolderKeys(prefix: string): Promise<string[]> {
  const client = getR2Client();
  const keys: string[] = [];
  let continuationToken: string | undefined;

  do {
    const response = await client.send(
      new ListObjectsV2Command({
        Bucket: BUCKET(),
        Prefix: prefix,
        ContinuationToken: continuationToken,
      })
    );
    for (const obj of response.Contents ?? []) {
      if (obj.Key) keys.push(obj.Key);
    }
    continuationToken = response.NextContinuationToken;
  } while (continuationToken);

  return keys;
}
