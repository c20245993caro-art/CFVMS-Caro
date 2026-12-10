import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, CarFront, ClipboardList, Wrench } from 'lucide-react';

const features = [
    { icon: CarFront, title: 'Vehicle records', description: 'Keep fleet details organized.' },
    { icon: Wrench, title: 'Maintenance', description: 'Track service and repairs.' },
    { icon: ClipboardList, title: 'Service history', description: 'Find work and costs quickly.' },
];

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Fleet Vehicle Maintenance System">
                <meta name="description" content="Manage vehicles and maintenance with CFVMS." />
            </Head>
            <div className="flex min-h-screen flex-col bg-[#f7f8fa] text-slate-950">
                <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
                    <Link href="/" className="flex items-center gap-3" aria-label="CFVMS home">
                        <img src="/cfvms-logo.png" alt="" className="size-11 rounded-lg bg-white object-contain" />
                        <span>
                            <span className="block font-bold text-[#0b3152]">CFVMS</span>
                            <span className="text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase">Fleet maintenance</span>
                        </span>
                    </Link>
                    {auth.user ? (
                        <Link
                            href={route('dashboard')}
                            className="rounded-lg bg-[#0b3152] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#12446e]"
                        >
                            Dashboard
                        </Link>
                    ) : (
                        <Link href={route('login')} className="text-sm font-semibold text-slate-700 transition hover:text-[#0b3152]">
                            Sign in
                        </Link>
                    )}
                </header>

                <main className="flex flex-1 flex-col">
                    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 py-16 text-center sm:px-8 sm:py-24">
                        <p className="text-xs font-bold tracking-[0.16em] text-[#e44936] uppercase">Fleet management made simple</p>
                        <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight text-[#102b43] sm:text-5xl md:text-6xl">
                            Keep your fleet
                            <span className="block text-[#e44936]">ready for the road.</span>
                        </h1>
                        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                            Manage vehicles, maintenance, and service records in one easy-to-use system.
                        </p>
                        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0b3152] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#12446e]"
                                >
                                    Open dashboard
                                    <ArrowRight className="size-4" aria-hidden="true" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('register')}
                                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0b3152] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#12446e]"
                                    >
                                        Get started
                                        <ArrowRight className="size-4" aria-hidden="true" />
                                    </Link>
                                    <Link
                                        href={route('login')}
                                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
                                    >
                                        Sign in
                                    </Link>
                                </>
                            )}
                        </div>
                    </section>

                    <section aria-label="CFVMS features" className="border-t border-slate-200 bg-white">
                        <div className="mx-auto grid max-w-5xl divide-y divide-slate-200 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8">
                            {features.map(({ icon: Icon, title, description }) => (
                                <div key={title} className="flex items-center gap-4 py-5 sm:px-6 sm:py-7">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#eaf1f6] text-[#0b3152]">
                                        <Icon className="size-5" aria-hidden="true" />
                                    </span>
                                    <div>
                                        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
                                        <p className="mt-1 text-xs text-slate-500">{description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </main>

                <footer className="py-5 text-center text-xs text-slate-500">
                    © {new Date().getFullYear()} CFVMS · Fleet Vehicle Maintenance System
                </footer>
            </div>
        </>
    );
}
