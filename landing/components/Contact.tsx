import styles from './Contact.module.css';

export default function Contact() {
    return (
        <section id="contact" className={styles.contact}>
            <div className={styles.container}>
                <h2 className={styles.title}>Get In Touch</h2>
                <p className={styles.subtitle}>Let's work together on your next project</p>
                <div className={styles.content}>
                    <div className={styles.info}>
                        <div className={styles.infoItem}>
                            <span className={styles.icon}>📧</span>
                            <div>
                                <h4>Email</h4>
                                <p>jone@example.com</p>
                            </div>
                        </div>
                        <div className={styles.infoItem}>
                            <span className={styles.icon}>📱</span>
                            <div>
                                <h4>Phone</h4>
                                <p>+1 234 567 890</p>
                            </div>
                        </div>
                        <div className={styles.infoItem}>
                            <span className={styles.icon}>📍</span>
                            <div>
                                <h4>Location</h4>
                                <p>San Francisco, CA</p>
                            </div>
                        </div>
                    </div>
                    <form className={styles.form}>
                        <div className={styles.formGroup}>
                            <input type="text" placeholder="Your Name" required />
                        </div>
                        <div className={styles.formGroup}>
                            <input type="email" placeholder="Your Email" required />
                        </div>
                        <div className={styles.formGroup}>
                            <input type="text" placeholder="Subject" required />
                        </div>
                        <div className={styles.formGroup}>
                            <textarea placeholder="Your Message" rows={5} required />
                        </div>
                        <button type="submit" className={styles.submit}>Send Message</button>
                    </form>
                </div>
            </div>
        </section>
    );
}