import styles from './Footer.module.css';

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.logo}>INBIO</div>
                <p className={styles.copyright}>
                    © 2024 INBIO. All rights reserved.
                </p>
                <div className={styles.links}>
                    <a href="#home">Home</a>
                    <a href="#features">Features</a>
                    <a href="#portfolio">Portfolio</a>
                    <a href="#contact">Contact</a>
                </div>
            </div>
        </footer>
    );
}
