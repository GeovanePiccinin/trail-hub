import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

export interface StorageDriver {
  put(key: string, data: Buffer): Promise<void>;
  get(key: string): Promise<Buffer | null>;
  delete(key: string): Promise<void>;
}

const SAFE_KEY = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/;

function createLocalDriver(): StorageDriver {
  const root = path.resolve(
    process.cwd(),
    process.env.STORAGE_LOCAL_DIR ?? ".storage",
  );

  function fileFor(key: string): string {
    if (!SAFE_KEY.test(key)) throw new Error("Chave de arquivo inválida.");
    return path.join(root, key);
  }

  return {
    async put(key, data) {
      await mkdir(root, { recursive: true });
      await writeFile(fileFor(key), data);
    },
    async get(key) {
      try {
        return await readFile(fileFor(key));
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw error;
      }
    },
    async delete(key) {
      await rm(fileFor(key), { force: true });
    },
  };
}

let driver: StorageDriver | undefined;

// Novos provedores (S3, R2, etc.) entram aqui, escolhidos por STORAGE_DRIVER.
export function getStorage(): StorageDriver {
  if (driver) return driver;
  const name = process.env.STORAGE_DRIVER ?? "local";
  if (name !== "local") {
    throw new Error(`STORAGE_DRIVER não suportado: ${name}`);
  }
  driver = createLocalDriver();
  return driver;
}
