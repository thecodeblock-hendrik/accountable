import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { useEditActivity, useLogActivity, useToday } from "@/api/activities"
import type { Activity } from "@/api/types"

import { RecordForm } from "./RecordForm"
import { Field, Input, Select, Textarea } from "./ui/Field"

const schema = z.object({
  kind: z.enum(["note", "call", "email"]),
  description: z.string().trim().min(1, "Enter a description"),
  occurred_on: z.string().min(1, "Choose a date"),
  follow_up_date: z.string(),
})

type Props = {
  target?: { contact_id: number } | { deal_id: number }
  activity?: Activity
  onClose: () => void
}

/** Log a note, call or email on a contact or deal, or edit one already logged. */
export function ActivityForm(props: Props) {
  const { data } = useToday()
  if (!data) return null
  return <ActivityFormBody {...props} today={data.today} />
}

function ActivityFormBody({ target, activity, onClose, today }: Props & { today: string }) {
  const log = useLogActivity()
  const edit = useEditActivity()
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      kind: activity?.kind === "call" || activity?.kind === "email" ? activity.kind : "note",
      description: activity?.description ?? "",
      occurred_on: activity?.occurred_at.slice(0, 10) ?? today,
      follow_up_date: activity?.follow_up_date ?? "",
    },
  })
  const mutation = activity ? edit : log

  const submit = handleSubmit(async (v) => {
    const body = { ...v, follow_up_date: v.follow_up_date || null }
    await (activity ? edit.mutateAsync({ id: activity.id, body }) : log.mutateAsync({ ...body, ...target! }))
    onClose()
  })

  return (
    <RecordForm
      title={activity ? "Edit activity" : "Log activity"}
      open
      onClose={onClose}
      onSubmit={submit}
      saving={mutation.isPending}
      error={mutation.error?.message}
    >
      <Field label="Type" required>
        <Select {...register("kind")}>
          <option value="note">Note</option>
          <option value="call">Call</option>
          <option value="email">Email</option>
        </Select>
      </Field>
      <Field label="Description" required error={errors.description?.message}><Textarea {...register("description")} /></Field>
      <Field label="Date" required error={errors.occurred_on?.message}><Input type="date" {...register("occurred_on")} /></Field>
      <Field label="Follow-up date"><Input type="date" {...register("follow_up_date")} /></Field>
    </RecordForm>
  )
}
