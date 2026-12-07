import styles from './Blog.module.css';

const posts = [
    {
        title: 'Getting Started with Next.js 14',
        date: 'Dec 15, 2024',
        readTime: '5 min read',
        image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=250&fit=crop',
        excerpt: 'Learn the basics of Next.js 14 and how to build modern web applications.',
    },
    {
        title: 'CSS Modules vs Tailwind CSS',
        date: 'Dec 10, 2024',
        readTime: '8 min read',
        image: 'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=400&h=250&fit=crop',
        excerpt: 'A comparison of two popular styling approaches in React applications.',
    },
    {
        title: 'TypeScript Best Practices',
        date: 'Dec 5, 2024',
        readTime: '6 min read',
        image: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400&h=250&fit=crop',
        excerpt: 'Tips and tricks for writing clean and maintainable TypeScript code.',
    },
];

export default function Blog() {
    return (
        <section id="blog" className={styles.blog}>
            <div className={styles.container}>
                <h2 className={styles.title}>Latest Blog Posts</h2>
                <p className={styles.subtitle}>Insights and tutorials on web development</p>
                <div className={styles.grid}>
                    {posts.map((post) => (
                        <article key={post.title} className={styles.card}>
                            <div className={styles.image}>
                                <img src={post.image} alt={post.title} />
                            </div>
                            <div className={styles.content}>
                                <div className={styles.meta}>
                                    <span>{post.date}</span>
                                    <span>•</span>
                                    <span>{post.readTime}</span>
                                </div>
                                <h3 className={styles.cardTitle}>{post.title}</h3>
                                <p className={styles.excerpt}>{post.excerpt}</p>
                                <a href="#" className={styles.readMore}>Read More →</a>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}