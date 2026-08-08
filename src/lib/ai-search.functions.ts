import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { interpretQuery } from "@/lib/ai-search.server";

const Input = z.object({ query: z.string().min(2).max(400) });

export const interpretSearch = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => Input.parse(data))
  .handler(async ({ data }) => interpretQuery(data.query));
