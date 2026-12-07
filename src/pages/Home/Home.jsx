import "./Home.css";
import cakes from "../../data/cakes.js";
import "../../App.css";

import heroImg from "../../assets/hero-cake.png";
import cakeMenu from "../../assets/cake8.png";



import { useNavigate } from "react-router-dom";




import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";



function Home() {

    const navigate = useNavigate();
    const phone = "9666725858";
    const whatsapp = "919666725858";
    const location = "https://www.google.com/maps/place/17%C2%B019'13.8%22N+78%C2%B033'47.9%22E/@17.3204968,78.5625525,18z/data=!4m4!3m3!8m2!3d17.3205!4d78.5633056?entry=tts&g_ep=EgoyMDI2MDUyMC4wIPu8ASoASAFQAw%3D%3D&skid=588620de-cf50-4eb2-a8ab-16b8e18df800";

    return (
        <>
            <section className="hero-section" id="home">

                <div className="hero-text">

                    <span className="badge">
                        Hyderabad's Premium Cake Studio
                    </span>

                    <h1>
                        Fresh Cakes
                        <br />
                        Crafted With Love
                    </h1>

                    <p>
                        Custom Cakes, Theme Cakes,
                        Birthday Cakes & Cool Cakes
                    </p>

                    <div className="buttons">

                        <button
                            type="button"
                            className="wa-btn"
                            onClick={() => navigate("/products")}
                        >
                            🍰 View All Cakes
                        </button>

                        <a href={location} target="_blank" rel="noreferrer" className="location-btn">
                            📍 Location
                        </a>

                        <a
                            href={`https://wa.me/${whatsapp}`}
                            target="_blank"
                            rel="noreferrer"
                            className="wa-btn"
                        >
                            WhatsApp Chat
                        </a>

                        <a href={`tel:+91${phone}`} className="call-btn">
                            📞 Call
                        </a>

                    </div>

                </div>

                <div className="hero-image">
    <img src={heroImg} alt="SS Cake Factory signature cake" />
</div>

            </section>


            <section className="slider-section">
                <h2>Trending Cakes</h2>

                <Swiper
                    modules={[Autoplay, Navigation]}
                    navigation={true}
                    grabCursor={true}
                    speed={5000}
                    spaceBetween={20}
                    loop={true}
                    autoplay={{
                        delay: 3000,
                        disableOnInteraction: false,
                    }}
                    breakpoints={{
    320: { slidesPerView: 1.5, slidesPerGroup: 1 },
    640: { slidesPerView: 2, slidesPerGroup: 2 },
    1024: { slidesPerView: 4, slidesPerGroup: 4 }
}}
                >

                    {cakes.map((cake) => (
                        <SwiperSlide key={cake.id} onClick={() => navigate(`/cake/${cake.id}`)}>
                            <img
                                src={cake.image}
                                alt={cake.name}
                                className="trending-cake-image"
                            />
                        </SwiperSlide>
                    ))}
                </Swiper>
            </section>

            <section className="menu-section" id="menu">

                <h2>🎂 Cake Price Menu</h2>

                <div className="menu-poster">
                    <img src={cakeMenu} alt="Cake Menu" />
                </div>

            </section>

            

            <section className="location-section" id="location">

                <h2>📍 Visit Our Store</h2>

                <p>Open our store location in Google Maps.</p>

                
                    Thank you
              

            </section>

            <section className="contact-section" id="contact">

    <h2>Contact Us</h2>

    <p>Choose how you want to contact us</p>

    <div className="contact-buttons">

        <a href={location} target="_blank" rel="noreferrer" className="location-btn">
            📍 Location
        </a>

        <a href={`tel:+91${phone}`} className="call-btn">
            📞 Call
        </a>

        <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="wa-btn"
        >
            WhatsApp
        </a>

    </div>

</section>

            
        </>
    );
}

export default Home;