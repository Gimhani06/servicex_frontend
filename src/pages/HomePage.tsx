
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  HeartHandshake,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";

const HomePage = () => {
  const [activeTab, setActiveTab] = useState<"SERVICE" | "PRODUCT">("SERVICE");
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  const navigate = useNavigate();

  const handleSearch = () => {
    const params = new URLSearchParams();

    if (keyword.trim()) {
      params.set("keyword", keyword.trim());
    }

    if (location.trim()) {
      params.set("location", location.trim());
    }

    const page = activeTab === "SERVICE" ? "/services" : "/products";

    navigate(`${page}?${params.toString()}`);
  };

  return (
    <>
    <section className="hero-section">
      <div className="hero-content">
        <div className="hero-badge">
          <MapPin size={17} />
          MADE FOR YOUR NEIGHBOURHOOD
        </div>

        <h1>
          Good people.
          <br />
          Useful things.
          <br />
          <span>Close to home.</span>
        </h1>

        <p className="hero-description">
          Discover trusted local services and one-of-a-kind
          products from people in your community.
        </p>

        <div className="hero-search">
          <div className="search-tabs">
            <button
              className={activeTab === "SERVICE" ? "search-tab active" : "search-tab"}
              onClick={() => setActiveTab("SERVICE")}
            >
              Services
            </button>

            <button
              className={activeTab === "PRODUCT" ? "search-tab active" : "search-tab"}
              onClick={() => setActiveTab("PRODUCT")}
            >
              Products
            </button>
          </div>

          <div className="search-fields">
            <div className="search-input-group">
              <Search size={21} />
              <input
                type="text"
                placeholder="What do you need help with?"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleSearch();
                }}
              />
            </div>

            <div className="search-input-group location-input">
              <MapPin size={21} />
              <input
                type="text"
                placeholder="Your area"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleSearch();
                }}
              />
            </div>

            <button className="hero-search-button" onClick={handleSearch}>
              Search <ArrowRight size={19} />
            </button>
          </div>
        </div>
      </div>
    </section>

    <section className="trust-section">
      <div className="trust-container">
        <div className="trust-item">
          <ShieldCheck size={32} />
          <h3>Trusted local people</h3>
          <p>Connect with people in your neighbourhood.</p>
        </div>

        <div className="trust-item">
          <MapPin size={32} />
          <h3>Right around the corner</h3>
          <p>Find services and products close to home.</p>
        </div>

        <div className="trust-item">
          <HeartHandshake size={32} />
          <h3>Community first</h3>
          <p>Support local skills, creators and small businesses.</p>
        </div>
      </div>
    </section>
    
<section className="featured-section">
  <div className="section-heading">
    <div>
      <p className="section-label">EXPLORE YOUR COMMUNITY</p>
      <h2>Services near you</h2>
      <p>Discover and compare trusted local professionals.</p>
    </div>

    <button className="view-all-button">
      View all services →
    </button>
  </div>

  <div className="service-categories">
    {[
      "Home repairs",
      "Cleaning",
      "Tutoring",
      "Creative services",
      "Tech help",
      "Handyman work",
    ].map((category) => (
      <button className="category-button" key={category}>
        {category}
      </button>
    ))}
  </div>

  <div className="featured-grid">
    {[
      {
        title: "Home Organising",
        provider: "Sample Provider 1",
        location: "Colombo 05",
        price: "Rs. 2,500",
        rating: "4.9",
        reviews: "24",
      },
      {
        title: "Interior Painting",
        provider: "Sample Provider 2",
        location: "Nugegoda",
        price: "Rs. 5,000",
        rating: "4.8",
        reviews: "18",
      },
      {
        title: "One-to-One Maths Tutoring",
        provider: "Sample Provider 3",
        location: "Kandy",
        price: "Rs. 1,500",
        rating: "5.0",
        reviews: "12",
      },
    ].map((service) => (
      <div className="featured-card" key={service.title}>
        <div className="featured-card-image">
          {service.title}
        </div>

        <div className="featured-card-content">
          <h3>{service.title}</h3>
          <p>{service.provider}</p>
          <p>{service.location}</p>
          <strong>{service.price}</strong>
          <p>⭐ {service.rating} ({service.reviews} reviews)</p>
        </div>
      </div>
    ))}
  </div>
</section>

 <section className="featured-section products-section">
  <div className="section-heading">
    <div>
      <p className="section-label">DISCOVER SOMETHING SPECIAL</p>
      <h2>Freshly listed</h2>
      <p>Beautiful things, already nearby.</p>
    </div>

    <button className="view-all-button">
      View all products →
    </button>
  </div>

  <div className="featured-grid">
    <div className="featured-card">
      <div className="featured-card-image">Handmade Crafts</div>
      <div className="featured-card-content">
        <h3>Handmade Crafts</h3>
        <p>Unique handmade creations from local makers.</p>
        <span>New listing</span>
      </div>
    </div>

    <div className="featured-card">
      <div className="featured-card-image">Home Decor</div>
      <div className="featured-card-content">
        <h3>Home Decor</h3>
        <p>Beautiful items to add character to your home.</p>
        <span>New listing</span>
      </div>
    </div>

    <div className="featured-card">
      <div className="featured-card-image">Local Products</div>
      <div className="featured-card-content">
        <h3>Local Products</h3>
        <p>Explore useful products offered by your neighbours.</p>
        <span>New listing</span>
      </div>
    </div>
  </div>
</section>
    </>
  );
};

export default HomePage;
