import React from 'react'
 
const MobileContainer = ({
    children,
}: {
    children: React.ReactNode
}) => {
    return (
        <main className="min-h-svh flex w-full grow mx-auto max-w-sm flex-col justify-between rounded-md px-5 py-8">
            {/* <div className="mb-4 flex justify-end">
                <LanguageSwitcher />
            </div> */}
            {children} 
        </main>
    )
}

export default MobileContainer
