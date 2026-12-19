import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { contacts } from "@/api/contacts"
import { organizations } from "@/api/organizations"
import type { Contact, Organization } from "@/api/types"
import { RecordForm } from "@/components/RecordForm"
import { Field, Input, Select } from "@/components/ui/Field"
import { STATUSES, STATUS_LABEL } from "@/theme/stages"

const schema = z.object({
  name: z.string().trim().min(1, "Enter a name"),
  email: z.string(),
  phone: z.string(),
  job_title: z.string(),
  organization_id: z.coerce.number({ error: "Choose an organization" }).int().positive("Choose an organization"),
  status: z.enum(STATUSES),
})
type Input_ = z.input<typeof schema>
type Output = z.output<typeof schema>

type Props = { contact: Contact | null; organizationId?: number; open: boolean; onClose: () => void }

/** Waits for the organizations, so the dropdown has its options when the form sets its value. */
export function ContactForm(props: Props) {
  const { data: orgs } = organizations.useList()
  if (!orgs) return null
  return <ContactFormBody {...props} orgs={orgs} />
}

function ContactFormBody({ contact, organizationId, open, onClose, orgs }: Props & { orgs: Organization[] }) {
  const create = contacts.useCreate()
  const update = contacts.useUpdate()
  const { register, handleSubmit, formState: { errors } } = useForm<Input_, unknown, Output>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "", email: "", phone: "", job_title: "", status: "lead",
      organization_id: organizationId ?? ("" as unknown as number),
      ...contact,
    },
  })
  const mutation = contact ? update : create

  const submit = handleSubmit(async (body) => {
    await (contact ? update.mutateAsync({ id: contact.id, body }) : create.mutateAsync(body))
    onClose()
  })

  return (
    <RecordForm
      title={contact ? "Edit contact" : "Add contact"}
      open={open}
      onClose={onClose}
      onSubmit={submit}
      saving={mutation.isPending}
      error={mutation.error?.message}
    >
      <Field label="Name" required error={errors.name?.message}><Input {...register("name")} /></Field>
      <Field label="Organization" required error={errors.organization_id?.message}>
        <Select {...register("organization_id")}>
          <option value="">Choose an organization</option>
          {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </Select>
      </Field>
      <Field label="Status">
        <Select {...register("status")}>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </Select>
      </Field>
      <Field label="Job title"><Input {...register("job_title")} /></Field>
      <Field label="Email"><Input type="email" {...register("email")} /></Field>
      <Field label="Phone"><Input {...register("phone")} /></Field>
    </RecordForm>
  )
}
