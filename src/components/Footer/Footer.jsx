import "./Footer.css";

function Footer() {
    const branches = [
        {
            name: "SS Cake Factory",
            phone: "9666725858",
            whatsapp: "919666725858",
            location:
                "https://www.google.com/maps/place/17%C2%B019'13.8%22N+78%C2%B033'47.9%22E/@17.3204968,78.5625525,18z/data=!4m4!3m3!8m2!3d17.3205!4d78.5633056?entry=tts&g_ep=EgoyMDI2MDUyMC4wIPu8ASoASAFQAw%3D%3D&skid=588620de-cf50-4eb2-a8ab-16b8e18df800",
        },
    ];

    return (
        <footer className="footer">

            <div className="footer__container">

                {/* Brand */}
                <div className="footer__brand">
                    <h2>SS Cake Factory</h2>
                    <p>Wholesale & Retail Cakes</p>
                </div>

                {/* Branches */}
                <div className="footer__branches">

                    <h3>Our Branches</h3>

                    <div className="footer__branch-grid">

                        {branches.map((branch) => (
                            <div
                                className="footer__branch"
                                key={branch.name}
                            >

                                <h4>{branch.name}</h4>

                                <div className="footer__branch-actions">

                                    {/* WhatsApp */}
                                    <a
                                        href={`https://wa.me/${branch.whatsapp}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="footer__whatsapp"
                                    >
                                        WhatsApp
                                    </a>

                                    {/* Call */}
                                    <a
                                        href={`tel:+91${branch.phone}`}
                                        className="footer__call"
                                    >
                                        Call
                                    </a>

                                    {/* Location */}
                                    <a
                                        href={branch.location}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="footer__location"
                                    >
                                        Location
                                    </a>

                                </div>

                            </div>
                        ))}

                    </div>

                </div>

                {/* Copyright */}
                <div className="footer__bottom">
                    © 2026 SS Cake Factory. All Rights Reserved.
                </div>

            </div>

        </footer>
    );
}

export default Footer;