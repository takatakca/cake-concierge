import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { askConcierge } from "@/lib/concierge.server";

const Input = z.object({ question: z.string().min(3).max(500) });

export const conciergeAsk = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => Input.parse(data))
  .handler(async ({ data }) => askConcierge(data.question));
