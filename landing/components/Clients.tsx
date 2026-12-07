import styles from './Clients.module.css';

const clients = [
    { name: 'Google', logo: '🔍' },
    { name: 'Microsoft', logo: '💻' },
    { name: 'Amazon', logo: '📦' },
    { name: 'Apple', logo: '🍎' },
    { name: 'Meta', logo: '👥' },
    { name: 'Netflix', logo: '🎬' },
];

const testimonials = [
    {
        text: 'Jone delivered an exceptional product that exceeded our expectations.',
        author: 'John Smith',
        role: 'CEO, TechCorp',
    },
    {
        text: 'Professional, creative, and always on time. Highly recommended!',
        author: 'Sarah Johnson',
        role: 'CTO, StartupXYZ',
    },
];

export default function Clients() {
    return (
        <section id="clients" className={styles.clients}>
            <div className={styles.container}>
                <h2 className={styles.title}>My Clients</h2>
                <p className={styles.subtitle}>Trusted by leading companies</p>
                <div className={styles.logos}>
                    {clients.map((client) => (
                        <div key={client.name} className={styles.logo}>
                            <span className={styles.logoIcon}>{client.logo}</span>
                            <span className={styles.logoName}>{client.name}</span>
                        </div>
                    ))}
                </div>
                <div className={styles.testimonials}>
                    {testimonials.map((testimonial) => (
                        <div key={testimonial.author} className={styles.testimonial}>
                            <p className={styles.text}>"{testimonial.text}"</p>
                            <div className={styles.author}>
                                <span className={styles.name}>{testimonial.author}</span>
                                <span className={styles.role}>{testimonial.role}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}