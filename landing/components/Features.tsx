import styles from './Features.module.css';

const features = [
    {
        title: 'UI/UX Design',
        description: 'Creating intuitive and beautiful user interfaces with modern design principles.',
        icon: '🎨',
    },
    {
        title: 'Frontend Development',
        description: 'Building responsive and performant web applications using React and Next.js.',
        icon: '💻',
    },
    {
        title: 'Backend Development',
        description: 'Developing robust server-side applications and APIs with Node.js.',
        icon: '⚙️',
    },
    {
        title: 'Mobile Apps',
        description: 'Creating cross-platform mobile applications using React Native.',
        icon: '📱',
    },
    {
        title: 'Animation',
        description: 'Adding smooth animations and transitions to enhance user experience.',
        icon: '✨',
    },
    {
        title: 'Consulting',
        description: 'Providing technical consulting and code review services.',
        icon: '',
    },
];

export default function Features() {
    return (
        <section id="features" className={styles.features}>
            <div className={styles.container}>
                <h2 className={styles.title}>My Services</h2>
                <p className={styles.subtitle}>What I can do for you</p>
                <div className={styles.grid}>
                    {features.map((feature) => (
                        <div key={feature.title} className={styles.card}>
                            <div className={styles.icon}>{feature.icon}</div>
                            <h3 className={styles.cardTitle}>{feature.title}</h3>
                            <p className={styles.cardDescription}>{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
