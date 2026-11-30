import React from 'react'
import { PhoneIcon } from '@/src/components/icons/outline'

interface SupportScreenProps {
	children: React.ReactNode
}

export const SupportScreen = ({children}: SupportScreenProps) => {
	return (
		<div className="border-default-border border-2 rounded-lg bg-card flex flex-col max-w-92 w-full
			p-6 h-148 divide-y divide-default-border">
			<div className='flex justify-between items-center pb-2'>
				<h1 id="support-title" className="text-lg font-semibold">
					Atendimento ao cliente
				</h1>
				<span className="text-brand-fg!">
					<PhoneIcon/>
				</span>
			</div>
			{children}
		</div>
	)
}

export default SupportScreen
