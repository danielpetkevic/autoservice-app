import { Head, Link } from "@inertiajs/react";
import { ArrowDown, ArrowRight, ArrowUpRight, Wrench } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function Welcome() {
    const { t } = useTranslation();

    return (
        <>
            <Head title="AutoService" />

            <div className="min-h-screen overflow-hidden bg-[#101113] text-white">
                <header className="relative z-10 mx-auto flex h-20 max-w-7xl items-center justify-between px-6 md:px-12">
                    <Link
                        href="/"
                        className="intro-fade flex items-center gap-3"
                    >
                        <div className="flex size-9 items-center justify-center rounded-lg border border-orange-500/30">
                            <Wrench className="size-4 text-orange-500" />
                        </div>

                        <span className="text-lg font-semibold tracking-tight">
                            autoservice
                            <span className="text-orange-500">.</span>
                        </span>
                    </Link>

                    <nav className="intro-fade flex items-center gap-6">
                        <Link
                            href="/login"
                            className="text-sm text-zinc-400 transition-colors hover:text-white"
                        >
                            {t("auth.login", "Sign in")}
                        </Link>

                        <Link
                            href="/register"
                            className="hidden items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm transition-colors hover:border-orange-500/50 sm:inline-flex"
                        >
                            {t("welcome.get_started", "Get started")}
                            <ArrowUpRight className="size-4" />
                        </Link>
                    </nav>
                </header>

                <main>
                    <section className="relative mx-auto flex min-h-[calc(100svh-5rem)] max-w-7xl flex-col justify-center px-6 pb-20 md:px-12">
                        <div className="pointer-events-none absolute top-1/3 right-[-15%] size-125 rounded-full bg-orange-500/[0.035] blur-[120px]" />

                        <div className="relative grid items-center gap-12 lg:grid-cols-[1fr_1.15fr]">
                            <div className="order-2 max-w-xl lg:order-1">
                                <div className="intro-rise mb-7 flex items-center gap-3">
                                    <span className="h-px w-8 bg-orange-500" />
                                    <span className="text-xs font-medium tracking-[0.3em] text-orange-400 uppercase">
                                        Automotive care
                                    </span>
                                </div>

                                <h1 className="intro-rise-delay text-5xl leading-[1.1] font-semibold tracking-[-0.055em] sm:text-6xl xl:text-7xl">
                                    Every detail
                                    <br />
                                    matters
                                    <span className="text-orange-500">.</span>
                                </h1>

                                <p className="intro-rise-late mt-7 max-w-md text-base leading-7 text-zinc-400">
                                    A simpler way to care for your car. Book
                                    appointments, track repairs, and stay in
                                    control of every service.
                                </p>

                                <div className="intro-rise-late mt-10 flex flex-wrap items-center gap-6">
                                    <Link
                                        href="/register"
                                        className="group inline-flex h-12 items-center gap-4 rounded-full bg-orange-500 px-6 text-sm font-medium text-black transition-colors hover:bg-orange-400"
                                    >
                                        Get started
                                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                                    </Link>

                                    <a
                                        href="#features"
                                        className="inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
                                    >
                                        Learn more
                                        <ArrowDown className="size-4" />
                                    </a>
                                </div>
                            </div>

                            <div className="order-1 lg:order-2">
                                <svg
                                    viewBox="0 0 700 340"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-full overflow-visible"
                                    role="img"
                                    aria-label="Animated outline of a sports car"
                                >
                                    <g
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path
                                            pathLength="1"
                                            className="car-draw"
                                            d="M45 254 H94 L123 210 L185 194 L270 129 Q333 100 429 119 L527 157 L591 205 L637 220 L653 251 H617 M559 251 H180 M118 251 H45"
                                            stroke="#E4E4E7"
                                            strokeWidth="2.5"
                                        />

                                        <path
                                            pathLength="1"
                                            className="car-draw car-draw-secondary"
                                            d="M276 132 L294 193 H521 L428 122 M297 194 L289 246 M522 194 L539 242"
                                            stroke="#71717A"
                                            strokeWidth="2"
                                        />

                                        <path
                                            pathLength="1"
                                            className="car-draw car-draw-secondary"
                                            d="M192 194 L266 134 M108 215 H172 M589 206 H627"
                                            stroke="#71717A"
                                            strokeWidth="2"
                                        />

                                        <circle
                                            className="wheel-reveal"
                                            cx="149"
                                            cy="252"
                                            r="42"
                                            stroke="#F97316"
                                            strokeWidth="3"
                                        />

                                        <circle
                                            className="wheel-reveal"
                                            cx="149"
                                            cy="252"
                                            r="20"
                                            stroke="#71717A"
                                            strokeWidth="2"
                                        />

                                        <circle
                                            className="wheel-reveal"
                                            cx="587"
                                            cy="252"
                                            r="42"
                                            stroke="#F97316"
                                            strokeWidth="3"
                                        />

                                        <circle
                                            className="wheel-reveal"
                                            cx="587"
                                            cy="252"
                                            r="20"
                                            stroke="#71717A"
                                            strokeWidth="2"
                                        />

                                        <path
                                            className="accent-reveal"
                                            d="M10 202 H87 M0 220 H66 M620 161 H684"
                                            stroke="#F97316"
                                            strokeWidth="2"
                                        />
                                    </g>
                                </svg>

                                <div className="intro-rise-late mt-4 flex items-center justify-between border-t border-white/10 pt-5 text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
                                    <span>Precision engineered</span>
                                    <span>01 — 03</span>
                                </div>
                            </div>
                        </div>

                        <div className="intro-fade absolute bottom-8 left-6 flex items-center gap-3 text-xs text-zinc-500 md:left-12">
                            <span className="h-7 w-px bg-zinc-700" />
                            Scroll to explore
                        </div>
                    </section>

                    <section
                        id="features"
                        className="border-t border-white/10 bg-[#151618] py-24"
                    >
                        <div className="mx-auto max-w-7xl px-6 md:px-12">
                            <div className="mb-14 flex items-center gap-3">
                                <span className="text-xs font-medium text-orange-500">
                                    01
                                </span>
                                <span className="text-xs tracking-[0.2em] text-zinc-400 uppercase">
                                    Why AutoService
                                </span>
                            </div>

                            <div className="grid gap-10 md:grid-cols-3">
                                {[
                                    {
                                        number: "01",
                                        title: "Book",
                                        description:
                                            "Schedule your next visit in just a few steps.",
                                    },
                                    {
                                        number: "02",
                                        title: "Track",
                                        description:
                                            "Follow the progress of your vehicle repairs.",
                                    },
                                    {
                                        number: "03",
                                        title: "Manage",
                                        description:
                                            "Keep your vehicles and payments in one place.",
                                    },
                                ].map((feature) => (
                                    <div
                                        key={feature.number}
                                        className="border-t border-white/15 pt-6"
                                    >
                                        <span className="text-xs text-orange-500">
                                            {feature.number}
                                        </span>
                                        <h2 className="mt-7 text-2xl font-medium tracking-tight">
                                            {feature.title}
                                        </h2>
                                        <p className="mt-3 max-w-xs text-sm leading-6 text-zinc-400">
                                            {feature.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                </main>

                <footer className="border-t border-white/10 px-6 py-7 text-xs text-zinc-500 md:px-12">
                    <div className="mx-auto flex max-w-7xl items-center justify-between">
                        <span>© {new Date().getFullYear()} AutoService</span>
                        <span>Built for better service.</span>
                    </div>
                </footer>
            </div>

            <style>{`
                .car-draw {
                    stroke-dasharray: 1;
                    stroke-dashoffset: 1;
                    animation: draw-car 1.65s cubic-bezier(.45, 0, .2, 1) .25s both;
                }

                .car-draw-secondary {
                    animation-delay: .6s;
                }

                .wheel-reveal {
                    transform-box: fill-box;
                    transform-origin: center;
                    animation: reveal-wheel .65s ease-out 1.15s both;
                }

                .accent-reveal {
                    animation: fade-in .7s ease-out 1.45s both;
                }

                .intro-fade {
                    animation: fade-in .8s ease-out 1.4s both;
                }

                .intro-rise {
                    animation: rise-in .7s ease-out .65s both;
                }

                .intro-rise-delay {
                    animation: rise-in .8s ease-out .85s both;
                }

                .intro-rise-late {
                    animation: rise-in .8s ease-out 1.1s both;
                }

                @keyframes draw-car {
                    to { stroke-dashoffset: 0; }
                }

                @keyframes reveal-wheel {
                    from { opacity: 0; transform: scale(.65); }
                    to { opacity: 1; transform: scale(1); }
                }

                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes rise-in {
                    from { opacity: 0; transform: translateY(18px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                @media (prefers-reduced-motion: reduce) {
                    .car-draw, .car-draw-secondary,
                    .wheel-reveal, .accent-reveal,
                    .intro-fade, .intro-rise,
                    .intro-rise-delay, .intro-rise-late {
                        animation: none;
                        stroke-dashoffset: 0;
                        opacity: 1;
                        transform: none;
                    }
                }
            `}</style>
        </>
    );
}
