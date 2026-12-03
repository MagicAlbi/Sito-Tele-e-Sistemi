export async function prepara() {
  await import('../verifiche-fine-modulo/cloudflare/prepara.mjs');
}

await prepara();
