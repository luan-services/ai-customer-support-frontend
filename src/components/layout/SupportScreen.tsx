import React from 'react'

interface SupportScreenProps {
    children: React.ReactNode
}

export const SupportScreen = ({children}: SupportScreenProps) => {
  return (
    <div className="border-primary-border border-2 rounded-md bg-card flex max-w-120 w-full
        px-8 py-10 h-132">
        {children}
    </div>
  )
}

export default SupportScreen