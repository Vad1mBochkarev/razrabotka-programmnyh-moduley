import styles from './Hero.module.css';

export default function Hero() {
    return (
        <section id="home" className={styles.hero}>
            <div className={styles.container}>
                <div className={styles.content}>
                    <p className={styles.subtitle}>WELCOME TO MY WORLD</p>
                    <h1 className={styles.title}>
                        Hi, I'm <span className={styles.accent}>Jone Lee</span>
                        <br />
                        a Developer.
                    </h1>
                    <p className={styles.description}>
                        I use animation as a third dimension by which to simplify experiences
                        and guiding through each and every interaction. I'm not adding
                        motion just to spruce things up, but doing it in ways that.
                    </p>
                </div>
                <div className={styles.image}>
                    <img
                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&h=600&fit=crop&crop=face"
                        alt="Jone Lee"
                    />
                </div>
            </div>
        </section>
    );
}
