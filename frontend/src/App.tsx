import { Route, Routes } from "react-router"

import { AppShell } from "@/components/AppShell"
import { Contacts } from "@/pages/Contacts"
import { Dashboard } from "@/pages/Dashboard"
import { Deals } from "@/pages/Deals"
import { Organizations } from "@/pages/Organizations"
import { ContactDetail } from "@/pages/contacts/ContactDetail"
import { DealDetail } from "@/pages/deals/DealDetail"
import { Pipeline } from "@/pages/Pipeline"
import { OrganizationDetail } from "@/pages/organizations/OrganizationDetail"

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Dashboard />} />
        <Route path="organizations" element={<Organizations />} />
        <Route path="organizations/:id" element={<OrganizationDetail />} />
        <Route path="contacts" element={<Contacts />} />
        <Route path="contacts/:id" element={<ContactDetail />} />
        <Route path="deals" element={<Deals />} />
        <Route path="deals/:id" element={<DealDetail />} />
        <Route path="pipeline" element={<Pipeline />} />
      </Route>
    </Routes>
  )
}
