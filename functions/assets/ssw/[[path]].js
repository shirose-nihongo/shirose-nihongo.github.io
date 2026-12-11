import { serveR2 } from "../../../cloudflare/r2-serve.js";
export const onRequest = (ctx) => serveR2(ctx);
