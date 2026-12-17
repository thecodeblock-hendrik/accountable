import { z } from "zod"

import { parseRand } from "@/lib/money"
import { STAGES } from "@/theme/stages"

/** The deal form. The value is typed in Rand and becomes integer cents. */
export const dealSchema = z.object({
  name: z.string().trim().min(1, "Enter a name"),
  organization_id: z.coerce.number({ error: "Choose an organization" }).int().positive("Choose an organization"),
  contact_id: z.coerce.number({ error: "Choose a main contact" }).int().positive("Choose a main contact"),
  stage: z.enum(STAGES),
  value: z
    .string()
    .trim()
    .transform((v, ctx) => {
      const cents = parseRand(v)
      if (cents === null) ctx.addIssue({ code: "custom", message: "Enter an amount in Rand, such as 48000.00" })
      return cents ?? 0
    }),
  probability: z.coerce.number({ error: "Enter 0 to 100" }).int("Enter 0 to 100").min(0, "Enter 0 to 100").max(100, "Enter 0 to 100"),
  close_date: z.string().min(1, "Choose a close date"),
})
export type DealFormInput = z.input<typeof dealSchema>
export type DealFormOutput = z.output<typeof dealSchema>
