/**
 * scripts/print-endpoints-tree.ts
 * اجرا:  npx ts-node -r tsconfig-paths/register scripts/print-endpoints-tree.ts
 */
import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import chalk from 'chalk';

(async () => {
  const app = await NestFactory.create(AppModule, { logger: false });

  // 1) تولید داکیومنت در حافظه
  const openApiDoc = SwaggerModule.createDocument(
    app,
    new DocumentBuilder().setTitle('tmp').build(),
  );

  // 2) ساخت درخت: paths -> /user/{id}  =>  ['user', '{id}']
  const tree: Record<string, any> = {};
  for (const fullPath of Object.keys(openApiDoc.paths)) {
    const segments = fullPath.split('/').filter(Boolean); // ['', 'user', ':id'] ⟶ ['user', ':id']
    let node = tree;
    for (const segment of segments) {
      node[segment] ??= {};
      node = node[segment];
    }
  }

  // 3) چاپ درخت با تورفتگی
  const print = (obj: any, depth = 0) => {
    for (const key of Object.keys(obj)) {
      console.log(`${'  '.repeat(depth)}${chalk.green(key)}`);
      print(obj[key], depth + 1);
    }
  };
  print(tree);

  await app.close();
})();

/*
نوشتن فایل JSON ساختار درختی
اگر به‌جای چاپ، می‌خواهی فایل خروجی بگیری (مثلاً برای سند پروژه):


import { writeFileSync } from 'fs';

writeFileSync('endpoint-tree.json', JSON.stringify(tree, null, 2));

بعد این فایل را می‌توانی در DokuWiki، Confluence یا هر جا ایمپورت کنی.
*/
