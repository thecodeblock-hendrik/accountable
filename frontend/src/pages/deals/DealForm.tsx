import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { contacts } from "@/api/contacts"
import { deals } from "@/api/deals"
import { organizations } from "@/api/organizations"
import type { Contact, Deal, Organization } from "@/api/types"
import { RecordForm } from "@/components/RecordForm"
import { Field, Input, Select } from "@/components/ui/Field"
import { centsToInput } from "@/lib/money"
import { STAGES, STAGE_LABEL, STAGE_PROBABILITY, type Stage } from "@/theme/stages"

import { type DealFormInput, type DealFormOutput, dealSchema } from "./dealSchema"

type Props = {
  deal: Deal | null
  stage?: Stage
  organizationId?: number
  contactId?: number
  open: boolean
  onClose: () => void
}

/** Waits for the lists, so each dropdown has its options when the form sets its value. */
export function DealForm(props: Props) {
  const { data: orgs } = organizations.useList()
  const { data: people } = contacts.useList()
  if (!orgs || !people) return null
  return <DealFormBody {...props} orgs={orgs} people={people} />
}

function DealFormBody({ deal, stage = "new", organizationId, contactId, open, onClose, orgs, people }: Props & { orgs: Organization[]; people: Contact[] }) {
  const create = deals.useCreate()
  const update = deals.useUpdate()
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<DealFormInput, unknown, DealFormOutput>({
    resolver: zodResolver(dealSchema),
    defaultValues: deal
      ? { ...deal, value: centsToInput(deal.value_cents) }
      : {
          name: "",
          organization_id: organizationId ?? ("" as unknown as number),
          contact_id: contactId ?? ("" as unknown as number),
          stage,
          value: "",
          probability: STAGE_PROBABILITY[stage],
          close_date: "",
        },
  })
  const orgId = Number(watch("organization_id")) || null
  const mutation = deal ? update : create
  const stageField = register("stage")

  const submit = handleSubmit(async ({ value, ...rest }) => {
    const body = { ...rest, value_cents: value }
    await (deal ? update.mutateAsync({ id: deal.id, body }) : create.mutateAsync(body))
    onClose()
  })

  return (
    <RecordForm
      title={deal ? "Edit deal" : "Add deal"}
      open={open}
      onClose={onClose}
      onSubmit={submit}
      saving={mutation.isPending}
      error={mutation.error?.message}
    >
      <Field label="Name" required error={errors.name?.message}><Input {...register("name")} /></Field>
      <Field label="Organization" required error={errors.organization_id?.message}>
        <Select {...register("organization_id", { onChange: () => setValue("contact_id", "" as unknown as number) })}>
          <option value="">Choose an organization</option>
          {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </Select>
      </Field>
      <Field label="Main contact" required error={errors.contact_id?.message}>
        <Select {...register("contact_id")} disabled={!orgId}>
          <option value="">{orgId ? "Choose a main contact" : "Choose an organization first"}</option>
          {people.filter((c) => c.organization_id === orgId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
      </Field>
      <Field label="Stage" required>
        <Select
          {...stageField}
          onChange={(e) => {
            stageField.onChange(e)
            setValue("probability", STAGE_PROBABILITY[e.target.value as Stage])
          }}
        >
          {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
        </Select>
      </Field>
      <Field label="Value (Rand)" required error={errors.value?.message}><Input inputMode="decimal" placeholder="48000.00" {...register("value")} /></Field>
      <Field label="Probability (%)" required error={errors.probability?.message}><Input type="number" {...register("probability")} /></Field>
      <Field label="Close date" required error={errors.close_date?.message}><Input type="date" {...register("close_date")} /></Field>
    </RecordForm>
  )
}
