import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 40 42" xmlns="http://www.w3.org/2000/svg">
            <text
                x="1"
                y="34"
                fill="currentColor"
                fontFamily="Manrope, sans-serif"
                fontSize="39"
                fontWeight="800"
                letterSpacing="-3"
            >
                A
            </text>
            <circle cx="35" cy="33" r="4" fill="var(--primary)" />
        </svg>
    );
}
