import { createAgent } from '@lucid-agents/core';
import { createAgentApp } from '@lucid-agents/hono';
import { http } from '@lucid-agents/http';
import { payments, paymentsFromEnv } from '@lucid-agents/payments';
import { z } from 'zod';
import { validatePhone, validateBatch } from './validate';

const agent = await createAgent({
  name: 'phone-validator',
  version: '1.0.0',
  description: 'Phone number validation and formatting API using libphonenumber',
})
  .use(http())
  .use(payments({ config: paymentsFromEnv() }))
  .build();

const { app, addEntrypoint } = await createAgentApp(agent);

const phoneResultSchema = z.object({
  input: z.string(),
  valid: z.boolean(),
  e164: z.string().nullable(),
  national: z.string().nullable(),
  international: z.string().nullable(),
  country: z.string().nullable(),
  countryCallingCode: z.string().nullable(),
  type: z.string().nullable(),
  carrier: z.string().nullable(),
  isPossible: z.boolean(),
  error: z.string().nullable(),
});

// Single phone validation - $0.001/call
addEntrypoint({
  key: 'validate',
  description: 'Validate and format a single phone number ($0.001)',
  price: '0.001',
  input: z.object({
    phone: z.string().min(1).describe('Phone number to validate'),
    defaultCountry: z.string().length(2).optional().describe('Default country code (ISO 3166-1 alpha-2)'),
  }),
  output: phoneResultSchema,
  handler: async (ctx) => {
    return { output: validatePhone(ctx.input.phone, ctx.input.defaultCountry) };
  },
});

// Batch phone validation - $0.008/call
addEntrypoint({
  key: 'validate-batch',
  description: 'Validate up to 20 phone numbers ($0.008)',
  price: '0.008',
  input: z.object({
    phones: z.array(z.string()).min(1).max(20).describe('Array of phone numbers (max 20)'),
    defaultCountry: z.string().length(2).optional().describe('Default country code'),
  }),
  output: z.object({
    results: z.array(phoneResultSchema),
    totalValid: z.number(),
    totalInvalid: z.number(),
  }),
  handler: async (ctx) => {
    return { output: validateBatch(ctx.input.phones, ctx.input.defaultCountry) };
  },
});

const port = Number(process.env.PORT ?? 3000);
const server = Bun.serve({ port, fetch: app.fetch });

console.log(`Phone Validator agent running at http://${server.hostname}:${server.port}`);
console.log(`  POST /entrypoints/validate/invoke       - $0.001/call`);
console.log(`  POST /entrypoints/validate-batch/invoke  - $0.008/call`);
console.log(`  GET  /health                             - free`);
