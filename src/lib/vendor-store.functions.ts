import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
export const getVendorStore = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ username: z.string().regex(/^[a-z0-9-]{3,32}$/), query: z.string().max(100).default(""), category: z.string().max(100).default("") }).parse(input))
  .handler(async ({ data }) => {
    const { readVendorStore } = await import("./vendor-store.server");
    return readVendorStore(data);
  });
