import styles from './Portfolio.module.css';

const projects = [
    {
        title: 'E-Commerce Platform',
        category: 'Web Development',
        description: 'Modern online store with React and Node.js',
        image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop',
    },
    {
        title: 'Mobile Banking App',
        category: 'Mobile App',
        description: 'Secure and intuitive banking experience',
        image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=400&h=300&fit=crop',
    },
    {
        title: 'Dashboard Analytics',
        category: 'UI/UX Design',
        description: 'Data visualization and analytics platform',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop',
    },
    {
        title: 'Social Media App',
        category: 'Mobile App',
        description: 'Connect and share with friends',
        image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=300&fit=crop',
    },
    {
        title: 'Fitness Tracker',
        category: 'Web Development',
        description: 'Track your health and fitness goals',
        image: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=400&h=300&fit=crop',
    },
    {
        title: 'Travel Planner',
        category: 'UI/UX Design',
        description: 'Plan your perfect trip with ease',
        image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop',
    },
];

export default function Portfolio() {
    return (
        <section id="portfolio" className={styles.portfolio}>
            <div className={styles.container}>
                <h2 className={styles.title}>My Portfolio</h2>
                <p className={styles.subtitle}>Recent projects I have worked on</p>
                <div className={styles.grid}>
                    {projects.map((project) => (
                        <div key={project.title} className={styles.card}>
                            <div className={styles.image}>
                                <img src={project.image} alt={project.title} />
                            </div>
                            <div className={styles.content}>
                                <span className={styles.category}>{project.category}</span>
                                <h3 className={styles.cardTitle}>{project.title}</h3>
                                <p className={styles.description}>{project.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
