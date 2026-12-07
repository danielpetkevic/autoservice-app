import { Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ArrowUpRight, Globe } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';
import CarIllustration from '@/components/welcome/car-illustration';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

const socials = {
    github: 'https://github.com/danielpetkevic',
    linkedin: 'https://www.linkedin.com/in/daniel-petkevi%C4%8D-492140386/',
};

export default function Welcome() {
    const { t, i18n } = useTranslation();
    const language = i18n.resolvedLanguage?.split('-')[0] ?? 'en';

    return (
        <>
            <Head title="AutoService" />

            <main className="dark flex h-svh w-full flex-col overflow-hidden bg-background font-[Manrope] text-foreground">
                <header className="welcome-header mx-auto flex h-20 w-full max-w-7xl shrink-0 items-center justify-between px-6">
                    <Link
                        href="/"
                        className="text-xl font-semibold tracking-tight"
                    >
                        AutoService
                        <span className="text-primary">.</span>
                    </Link>

                    <div className="flex items-center gap-3">
                        <Select
                            value={language}
                            onValueChange={(value) => {
                                void i18n.changeLanguage(value);
                            }}
                        >
                            <SelectTrigger
                                aria-label="Select language"
                                className="w-25 border-0 bg-transparent shadow-none"
                            >
                                <Globe className="size-4" />
                                <SelectValue />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="en">EN</SelectItem>
                                <SelectItem value="lt">LT</SelectItem>
                                <SelectItem value="pl">PL</SelectItem>
                            </SelectContent>
                        </Select>

                        <Button variant="ghost" asChild>
                            <Link href="/login">
                                {t('welcome.sign_in', {
                                    defaultValue: 'Sign in',
                                })}
                                <ArrowUpRight className="size-4" />
                            </Link>
                        </Button>
                    </div>
                </header>

                <section className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col items-center justify-center gap-6 px-6 py-4">
                    <div className="w-full max-w-5xl shrink">
                        <CarIllustration />
                    </div>

                    <div className="shrink-0 space-y-4 text-center">
                        <h1 className="welcome-heading text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                            {t('welcome.title', {
                                defaultValue: 'Every detail matters',
                            })}
                            <span className="text-primary">.</span>
                        </h1>

                        <p className="welcome-subtitle text-sm text-muted-foreground sm:text-base">
                            {t('welcome.subtitle', {
                                defaultValue:
                                    'Precision in service. Simplicity in experience.',
                            })}
                        </p>

                        <div className="welcome-action pt-2">
                            <Button size="lg" asChild>
                                <Link href="/register">
                                    {t('welcome.get_started', {
                                        defaultValue: 'Get started',
                                    })}
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </section>

                <footer className="welcome-footer mx-auto flex h-16 w-full max-w-7xl shrink-0 items-center justify-between gap-4 px-6">
                    <div className="flex flex-col gap-1">
                        <span className="text-xs text-muted-foreground">
                            {t('welcome.developed_by', {
                                defaultValue: 'Designed & developed by',
                            })}
                        </span>
                        <span className="text-xs font-semibold">
                            Daniel Petkevic
                            <span className="text-primary">.</span>
                        </span>
                    </div>

                    <div className="flex items-center gap-4">
                        <a
                            href={socials.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="GitHub"
                            className="flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <FaGithub className="size-4" />
                            <span className="hidden sm:inline">GitHub</span>
                        </a>

                        <a
                            href={socials.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="LinkedIn"
                            className="flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <FaLinkedin className="size-4" />
                            <span className="hidden sm:inline">LinkedIn</span>
                        </a>
                    </div>
                </footer>
            </main>
        </>
    );
}
