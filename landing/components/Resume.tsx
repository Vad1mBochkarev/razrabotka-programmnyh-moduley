import styles from './Resume.module.css';

const experience = [
    {
        year: '2022 - Present',
        title: 'Senior Developer',
        company: 'Tech Corp',
        description: 'Leading frontend development team and architecture decisions.',
    },
    {
        year: '2019 - 2022',
        title: 'Full Stack Developer',
        company: 'Digital Agency',
        description: 'Developed web applications using React, Node.js, and PostgreSQL.',
    },
    {
        year: '2017 - 2019',
        title: 'Junior Developer',
        company: 'Startup Inc',
        description: 'Built responsive websites and learned modern web technologies.',
    },
];

const skills = [
    { name: 'React / Next.js', level: 95 },
    { name: 'TypeScript', level: 90 },
    { name: 'Node.js', level: 85 },
    { name: 'UI/UX Design', level: 80 },
    { name: 'Python', level: 75 },
];

export default function Resume() {
    return (
        <section id="resume" className={styles.resume}>
            <div className={styles.container}>
                <h2 className={styles.title}>My Resume</h2>
                <p className={styles.subtitle}>Experience and skills</p>
                <div className={styles.content}>
                    <div className={styles.column}>
                        <h3 className={styles.columnTitle}>Experience</h3>
                        {experience.map((item) => (
                            <div key={item.title} className={styles.item}>
                                <span className={styles.year}>{item.year}</span>
                                <h4 className={styles.itemTitle}>{item.title}</h4>
                                <span className={styles.company}>{item.company}</span>
                                <p className={styles.description}>{item.description}</p>
                            </div>
                        ))}
                    </div>
                    <div className={styles.column}>
                        <h3 className={styles.columnTitle}>Skills</h3>
                        {skills.map((skill) => (
                            <div key={skill.name} className={styles.skill}>
                                <div className={styles.skillHeader}>
                                    <span>{skill.name}</span>
                                    <span>{skill.level}%</span>
                                </div>
                                <div className={styles.skillBar}>
                                    <div
                                        className={styles.skillProgress}
                                        style={{ width: `${skill.level}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}