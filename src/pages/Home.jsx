import React, { useEffect } from 'react';
import Navbar from '../components/Navbar';
import './Home.css';

const Home = () => {
  useEffect(() => {
    const observerOptions = {
      threshold: 0.2,
      rootMargin: "0px"
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate');
        }
      });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    animatedElements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="home-container">
      <Navbar />
      
      <main className="main-content">
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-content animate-on-scroll">
            <h1 className="hero-title">
              Create & Manage Professional
              <span className="gradient-text">E-Certificates</span>
            </h1>
            <p className="hero-subtitle">
              Transform your certification process with our powerful platform
            </p>
            <div className="hero-actions">
              <button className="btn-primary">Get Started Free</button>
              <button className="btn-secondary">View Templates</button>
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <span className="stat-icon">🏆</span>
                <span className="stat-text">50K+ Certificates Generated</span>
              </div>
              <div className="stat-item">
                <span className="stat-icon">⭐</span>
                <span className="stat-text">4.9/5 User Rating</span>
              </div>
            </div>
          </div>
          
          <div className="hero-visual animate-on-scroll">
            <div className="certificate-display">
              <div className="certificate-card main"></div>
              <div className="certificate-card overlay-1"></div>
              <div className="certificate-card overlay-2"></div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="features-section" id="features">
          <h2 className="section-title animate-on-scroll">
            Why Choose Our Platform?
          </h2>
          <div className="features-grid">
            {[
              {
                icon: "🚀",
                title: "Instant Generation",
                desc: "Create hundreds of certificates in seconds"
              },
              {
                icon: "🎨",
                title: "Beautiful Templates",
                desc: "Choose from 50+ professional designs"
              },
              {
                icon: "📱",
                title: "Responsive Design",
                desc: "Perfect view on all devices"
              },
              {
                icon: "🔒",
                title: "Secure & Verified",
                desc: "Built-in verification system"
              }
            ].map((feature, index) => (
              <div className="feature-card animate-on-scroll" key={index}>
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-desc">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Process Section */}
        <section className="process-section">
          <h2 className="section-title animate-on-scroll">
            How It Works
          </h2>
          <div className="process-steps">
            {[
              {
                step: "01",
                title: "Upload Data",
                desc: "Import your recipient details"
              },
              {
                step: "02",
                title: "Choose Design",
                desc: "Select and customize template"
              },
              {
                step: "03",
                title: "Generate & Share",
                desc: "Instantly create and distribute"
              }
            ].map((step, index) => (
              <div className="step-card animate-on-scroll" key={index}>
                <div className="step-number">{step.step}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-desc">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="cta-section">
          <div className="cta-content animate-on-scroll">
            <h2 className="cta-title">Ready to Get Started?</h2>
            <p className="cta-desc">Join thousands of satisfied users today</p>
            <button className="btn-primary btn-large">
              Create Your First Certificate
            </button>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <h3>E-Certificate</h3>
            <p>Making certification simple and professional</p>
          </div>
          <div className="footer-links">
            <div className="link-group">
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#templates">Templates</a>
              <a href="#pricing">Pricing</a>
            </div>
            <div className="link-group">
              <h4>Company</h4>
              <a href="#about">About</a>
              <a href="#contact">Contact</a>
              <a href="#help">Help Center</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2023 E-Certificate. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
