import { useEffect, useRef, useState } from 'react';
import CarSvg from '@/assets/car-illustration.svg?react';
import '../../../css/car-animation.css';

export default function CarIllustration() {
    const containerRef = useRef<HTMLDivElement>(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const container = containerRef.current;

        if (!container) return;

        const paths = container.querySelectorAll<SVGPathElement>(
            '#Car_x5F_Body path, #Windows path, #Headlights path',
        );

        paths.forEach((path) => {
            const length = path.getTotalLength();

            path.style.setProperty('--path-length', `${length}px`);
        });

        setReady(true);
    }, []);

    return (
        <div
            ref={containerRef}
            className={`car-stage flex w-full items-center justify-center ${
                ready ? 'is-ready' : ''
            }`}
        >
            <CarSvg
                className="car-art block max-h-[35svh] w-full"
                role="img"
                aria-label="Animated car illustration"
                preserveAspectRatio="xMidYMid meet"
            />
        </div>
    );
}
