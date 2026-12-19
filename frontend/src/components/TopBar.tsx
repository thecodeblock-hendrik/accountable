import { GlobalSearch } from "./GlobalSearch"
import { NewMenu } from "./NewMenu"

export function TopBar() {
  return (
    <div className="mb-[18px] flex items-center gap-3">
      <GlobalSearch />
      <div className="flex-1" />
      <NewMenu />
    </div>
  )
}
