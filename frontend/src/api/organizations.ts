import { makeResource } from "./resource"
import type { Organization, OrganizationIn } from "./types"

export const organizations = makeResource<Organization, OrganizationIn>("/organizations")
