"use client"

import { useEffect, useState } from "react";

interface FadeInSectionProps {
    children: React.ReactNode;
    triggerKey: string;
}

function FadeIn({ children }: { children: React.ReactNode }) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const timeout = setTimeout(() => {
            setVisible(true);
        }, 20);

        return () => clearTimeout(timeout);
    }, []);

    return (
        <div
            className={`
        flex w-full transition-all duration-500 translate-y-1 ease-out
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}
      `}
        >
            {children}
        </div>
    )
}

export function FadeInSection({ children, triggerKey }: FadeInSectionProps) {
    // remontar pelo key reinicia a transição quando o triggerKey muda, sem setState síncrono no effect
    return <FadeIn key={triggerKey}>{children}</FadeIn>;
}
