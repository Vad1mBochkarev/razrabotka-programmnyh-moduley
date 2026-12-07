import styles from './Header.module.css';

const navItems = [
    'HOME',
    'FEATURES',
    'PORTFOLIO',
    'RESUME',
    'CLIENTS',
    'PRICING',
    'BLOG',
    'CONTACT',
];

export default function Header() {
    return (
        <header className={styles.header}>
            <div className={styles.container}>
                <div className={styles.logo}>
                    <div className={styles.avatar}>
                        <img
                            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"
                            alt="Avatar"
                        />
                    </div>
                    <span className={styles.logoText}>INBIO</span>
                </div>
                <nav className={styles.nav}>
                    {navItems.map((item) => (
                        <a
                            key={item}
                            href={`#${item.toLowerCase()}`}
                            className={`${styles.navItem} ${item === 'HOME' ? styles.active : ''}`}
                        >
                            {item}
                        </a>
                    ))}
                </nav>
            </div>
        </header>
    );
}
