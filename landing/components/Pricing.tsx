import styles from './Pricing.module.css';

const plans = [
    {
        name: 'Basic',
        price: '$49',
        period: '/month',
        features: ['5 Projects', '10GB Storage', 'Basic Support', 'Email Notifications'],
        popular: false,
    },
    {
        name: 'Standard',
        price: '$99',
        period: '/month',
        features: ['15 Projects', '50GB Storage', 'Priority Support', 'API Access', 'Custom Domain'],
        popular: true,
    },
    {
        name: 'Premium',
        price: '$199',
        period: '/month',
        features: ['Unlimited Projects', 'Unlimited Storage', '24/7 Support', 'API Access', 'Custom Domain', 'Analytics'],
        popular: false,
    },
];

export default function Pricing() {
    return (
        <section id="pricing" className={styles.pricing}>
            <div className={styles.container}>
                <h2 className={styles.title}>Pricing Plans</h2>
                <p className={styles.subtitle}>Choose the plan that fits your needs</p>
                <div className={styles.grid}>
                    {plans.map((plan) => (
                        <div
                            key={plan.name}
                            className={`${styles.card} ${plan.popular ? styles.popular : ''}`}
                        >
                            {plan.popular && <span className={styles.badge}>Popular</span>}
                            <h3 className={styles.planName}>{plan.name}</h3>
                            <div className={styles.price}>
                                <span className={styles.amount}>{plan.price}</span>
                                <span className={styles.period}>{plan.period}</span>
                            </div>
                            <ul className={styles.features}>
                                {plan.features.map((feature) => (
                                    <li key={feature} className={styles.feature}>
                                        ✓ {feature}
                                    </li>
                                ))}
                            </ul>
                            <button className={styles.cta}>Get Started</button>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}