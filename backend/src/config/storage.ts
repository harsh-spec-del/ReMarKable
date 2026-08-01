import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { env } from './env';

export interface StoredFile {
  key: string;
  url: string;
}

function localPath(key: string) {
  return path.resolve(env.uploadDir, key);
}

let firebaseBucket: any = null;

async function initFirebase() {
  if (firebaseBucket) return firebaseBucket;
  const { initializeApp, cert, getApps } = await import('firebase-admin/app');
  const { getStorage } = await import('firebase-admin/storage');

  if (getApps().length === 0) {
    const options: any = { storageBucket: env.firebase.storageBucket };
    if (env.firebase.clientEmail && env.firebase.privateKey) {
      options.credential = cert({
        projectId: env.firebase.projectId,
        clientEmail: env.firebase.clientEmail,
        privateKey: env.firebase.privateKey.replace(/\\n/g, '\n'),
      });
    }
    initializeApp(options);
  }
  firebaseBucket = getStorage().bucket(env.firebase.storageBucket || undefined);
  return firebaseBucket;
}

function firebasePublicUrl(key: string) {
  const bucket = env.firebase.storageBucket.replace(/^gs:\/\//, '');
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(key)}?alt=media`;
}

async function putObject(key: string, buffer: Buffer, contentType?: string) {
  if (env.storageProvider === 's3') {
    const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3');
    const client = new S3Client({
      region: env.s3.region,
      endpoint: env.s3.endpoint || undefined,
      credentials:
        env.s3.accessKeyId && env.s3.secretAccessKey
          ? { accessKeyId: env.s3.accessKeyId, secretAccessKey: env.s3.secretAccessKey }
          : undefined,
    });
    await client.send(
      new PutObjectCommand({ Bucket: env.s3.bucket, Key: key, Body: buffer, ContentType: contentType })
    );
    return;
  }

  if (env.storageProvider === 'firebase') {
    const bucket = await initFirebase();
    await bucket.file(key).save(buffer, { contentType, resumable: false });
    return;
  }

  const dir = path.resolve(env.uploadDir);
  await fs.promises.mkdir(dir, { recursive: true });
  await fs.promises.writeFile(path.join(dir, key), buffer);
}

async function deleteObject(key: string) {
  if (env.storageProvider === 's3') {
    const { S3Client, DeleteObjectCommand } = await import('@aws-sdk/client-s3');
    const client = new S3Client({
      region: env.s3.region,
      endpoint: env.s3.endpoint || undefined,
      credentials:
        env.s3.accessKeyId && env.s3.secretAccessKey
          ? { accessKeyId: env.s3.accessKeyId, secretAccessKey: env.s3.secretAccessKey }
          : undefined,
    });
    await client.send(
      new DeleteObjectCommand({ Bucket: env.s3.bucket, Key: key })
    );
    return;
  }

  if (env.storageProvider === 'firebase') {
    const bucket = await initFirebase();
    await bucket.file(key).delete().catch(() => {});
    return;
  }

  await fs.promises.unlink(localPath(key)).catch(() => {});
}

export async function getFileUrl(key: string): Promise<string> {
  if (env.storageProvider === 's3') {
    if (env.s3.publicUrl) return `${env.s3.publicUrl.replace(/\/$/, '')}/${key}`;

    const { S3Client, GetObjectCommand } = await import('@aws-sdk/client-s3');
    const { getSignedUrl } = await import('@aws-sdk/s3-request-presigner');
    const client = new S3Client({
      region: env.s3.region,
      endpoint: env.s3.endpoint || undefined,
      credentials:
        env.s3.accessKeyId && env.s3.secretAccessKey
          ? { accessKeyId: env.s3.accessKeyId, secretAccessKey: env.s3.secretAccessKey }
          : undefined,
    });
    return await getSignedUrl(client, new GetObjectCommand({ Bucket: env.s3.bucket, Key: key }), {
      expiresIn: 3600,
    });
  }

  if (env.storageProvider === 'firebase') {
    return firebasePublicUrl(key);
  }

  return `${env.publicBaseUrl.replace(/\/$/, '')}/uploads/${key}`;
}

export async function saveFile(buffer: Buffer, originalName: string): Promise<StoredFile> {
  const ext = path.extname(originalName);
  const key = `${uuidv4()}${ext}`;
  await putObject(key, buffer, 'application/octet-stream');
  return { key, url: await getFileUrl(key) };
}

export async function deleteFile(key: string): Promise<void> {
  if (!key) return;
  await deleteObject(key);
}

export async function withFileUrls(files: { filePath: string }[]): Promise<any[]> {
  return Promise.all(files.map(async (f) => ({ ...f, url: await getFileUrl(f.filePath) })));
}
