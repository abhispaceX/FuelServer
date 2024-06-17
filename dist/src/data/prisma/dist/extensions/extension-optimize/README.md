# Prisma Optimize Prisma Client extension

This is the package for the [Prisma Client extension](https://www.prisma.io/docs/concepts/components/prisma-client/client-extensions?utm_source=github&utm_medium=optimize-readme), which enables the use of Prisma Optimize.

Prisma Optimize enables developers to profile and get performance-related recommendations while developing applications with Prisma ORM.

It is part of the [Prisma](https://www.prisma.io?utm_source=github&utm_medium=optimize-readme) ecosystem, alongside other tools such as:

- [Prisma Accelerate](https://www.prisma.io/data-platform/accelerate?utm_source=github&utm_medium=optimize-readme): Global database cache with scalable connection pooling.
- [Prisma Pulse](https://www.prisma.io/data-platform/pulse?utm_source=github&utm_medium=optimize-readme): Real-time database events with type-safe subscriptions.

Prisma is leading Data DX, a philosophy that promotes simplicity in data-driven application development. Learn more on the [Data DX manifesto](https://www.datadx.io/?utm_source=github&utm_medium=optimize-readme).

## Getting started with Prisma Optimize

Enabling Prisma Optimize in your local development workflow is really simple.

### 1. Install the extension

```
npm install @prisma/extension-optimize --save-dev
```

> Starting a Prisma ORM project from scratch? Follow https://www.prisma.io/docs/getting-started

### 2. Enable the `tracing` preview feature in your Prisma schema

Prisma Optimize uses [Prisma ORM's OpenTelemetry tracing functionality](https://www.prisma.io/docs/orm/prisma-client/observability-and-logging/opentelemetry-tracing). Enabled it in your Prisma schema:

```diff
 generator client {
   provider        = "prisma-client-js"
+  previewFeatures = ["tracing"]
 }
```

After enabling the `tracing` preview feature, you need to re-generate your Prisma Client:

```
npx prisma generate
```

### 3. Extend your Prisma Client with Prisma Optimize support

```typescript
import { PrismaClient } from "@prisma/client";
import { withOptimize } from "@prisma/extension-optimize";

const prisma = new PrismaClient().$extends(withOptimize());
```

The extension will orchestrate the user experience around Prisma Optimize. When running your app, you will:

- Be required to log into the Prisma Data Platform through your GitHub account
- And be instructed to visit the URL of your Optimize dashboard:

  ```terminal
  $ tsx index.ts
  
  ┌─────────────────────────────────┐
  │ See your Optimize dashboard at: │
  │ https://optimize.prisma.io/     │
  └─────────────────────────────────┘
  
  [...]
  ```

## Got feedback?

Please [submit an issue](https://github.com/prisma/optimize-feedback/issues/new/choose) or [join a discussion](https://github.com/prisma/optimize-feedback/discussions) in our [feedback repository](https://github.com/prisma/optimize-feedback/)
