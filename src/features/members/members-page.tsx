'use client'

import { Heading } from '@/components/ui/heading'
import { Icon } from '@/components/ui/icons'
import { Avatar, Badge } from '@/components/ui/primitives'
import { panel, primary, quiet } from '@/components/ui/styles'
import { useWorkspace } from '@/lib/demo/workspace'

export function MembersPage() {
  const { house, admin, setModal } = useWorkspace()
  if (!house) return null
  return <>
    <Heading title="Members" subtitle={`Manage the people sharing electricity at ${house.name}.`}>{admin && <button className={primary} onClick={() => setModal({ type: 'invite' })}><Icon name="plus" size={17}/>Invite member</button>}</Heading>
    <section className={`${panel} divide-y divide-line`}><div className="px-4 py-4 sm:px-5"><h2 className="text-lg font-bold">Household members</h2><p className="mt-1 text-muted">{house.members.length} {house.members.length === 1 ? 'person' : 'people'} in this workspace</p></div>{house.members.map((member, index) => <div key={member.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto_auto] sm:px-5"><div className="flex min-w-0 items-center gap-2"><Avatar name={member.name} index={index}/><div className="min-w-0 break-words"><strong>{member.name}{member.name === 'Leumas' ? ' (you)' : ''}</strong><p className="text-muted">{member.role}</p></div></div><span className="col-start-1 text-muted sm:col-auto">{member.meter || 'No individual meter'}</span><span className="row-start-1 col-start-2 sm:col-auto sm:row-auto"><Badge>{member.status}</Badge></span>{admin && <button className={quiet} onClick={() => setModal({ type: 'member', name: member.name })}>Manage</button>}</div>)}</section>
  </>
}
