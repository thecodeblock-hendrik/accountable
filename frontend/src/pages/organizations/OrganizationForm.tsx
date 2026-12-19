import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { organizations } from "@/api/organizations"
import type { Organization } from "@/api/types"
import { RecordForm } from "@/components/RecordForm"
import { Field, Input, Textarea } from "@/components/ui/Field"

const schema = z.object({
  name: z.string().trim().min(1, "Enter a name"),
  website: z.string(),
  industry: z.string(),
  notes: z.string(),
})
type Values = z.infer<typeof schema>

type Props = { organization: Organization | null; open: boolean; onClose: () => void }

export function OrganizationForm({ organization, open, onClose }: Props) {
  const create = organizations.useCreate()
  const update = organizations.useUpdate()
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", website: "", industry: "", notes: "", ...organization },
  })
  const mutation = organization ? update : create

  const submit = handleSubmit(async (body) => {
    await (organization ? update.mutateAsync({ id: organization.id, body }) : create.mutateAsync(body))
    onClose()
  })

  return (
    <RecordForm
      title={organization ? "Edit organization" : "Add organization"}
      open={open}
      onClose={onClose}
      onSubmit={submit}
      saving={mutation.isPending}
      error={mutation.error?.message}
    >
      <Field label="Name" required error={errors.name?.message}><Input {...register("name")} /></Field>
      <Field label="Website"><Input {...register("website")} /></Field>
      <Field label="Industry"><Input {...register("industry")} /></Field>
      <Field label="Notes"><Textarea {...register("notes")} /></Field>
    </RecordForm>
  )
}
