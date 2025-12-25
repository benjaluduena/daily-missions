'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
    const pathname = usePathname();

    const navItems = [
        { href: '/', icon: '🏠' },
        { href: '/gym', icon: '💪' },
        { href: '/stats', icon: '📈' },
        { href: '/profile', icon: '⚙️' },
    ];

    return (
        <nav className="nav-bar nav-bar--minimal">
            {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`nav-link ${isActive ? 'active' : ''}`}
                    >
                        <span className="nav-icon">{item.icon}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
