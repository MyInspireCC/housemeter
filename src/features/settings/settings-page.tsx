'use client'

import { Preferences } from '@/features/settings/preferences'
import { useWorkspace } from '@/lib/demo/workspace'

export function SettingsPage() {
  const { house, admin, dark, toggleDark, updateHouse, notify } = useWorkspace()
  if (!house) return null
  return <Preferences h={house} admin={admin} dark={dark} toggle={toggleDark} update={(patch) => updateHouse(house.id, (item) => ({ ...item, ...patch }))} notify={notify} />
}
