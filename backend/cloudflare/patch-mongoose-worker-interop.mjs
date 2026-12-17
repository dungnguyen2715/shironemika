import { readFile, writeFile } from 'node:fs/promises';

// Wrangler's CommonJS-to-ESM wrapper turns a namespace import of Mongoose into
// an object with read-only getters. Mongoose's createConnection() then tries to
// increment that wrapper's nextConnectionId and throws in Workers.
const mongooseCoreModule = new URL(
  '../node_modules/@nestjs/mongoose/dist/mongoose-core.module.js',
  import.meta.url,
);
const source = await readFile(mongooseCoreModule, 'utf8');
const namespaceImport = "import * as mongoose from 'mongoose';";
const defaultImport = "import mongoose from 'mongoose';";

if (source.includes(namespaceImport)) {
  await writeFile(mongooseCoreModule, source.replace(namespaceImport, defaultImport));
  console.info('Applied the Mongoose default-import compatibility patch for Cloudflare Workers.');
} else if (!source.includes(defaultImport)) {
  throw new Error(
    'Could not find the expected Mongoose import in @nestjs/mongoose. Review the installed package before deploying.',
  );
}
