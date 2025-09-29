import React, { useState } from 'react';
import { Link } from 'react-router-dom';

function LandingPage({ onShowLogin, onShowRegister }) {
  const [activeFeature, setActiveFeature] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  React.useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % 3);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      icon: '🎯',
      title: 'Skill-Based Matching',
      description: 'Get matched with opportunities based on your actual skills, not just keywords.'
    },
    {
      icon: '📊',
      title: 'ATS Optimization',
      description: 'Optimize your resume for Applicant Tracking Systems and increase your chances.'
    },
    {
      icon: '🎓',
      title: 'Personalized Learning',
      description: 'Receive course recommendations tailored to your career goals and skill gaps.'
    }
  ];

  return (
    <div className="landing-page">

      {/* Navigation Bar */}
   {/* Navigation Bar */}
<nav className="navbar">
  <div className="navbar-container">
    {/* Left Side: Logo + Site Name */}
    <div className="navbar-brand">
      <span className="navbar-logo">🚀</span>
      <span className="navbar-name">SkillOHire</span>
    </div>

    {/* Right Side: Auth Buttons */}
    <div className="navbar-actions">
      <button className="btn-outline" onClick={onShowLogin}>Sign In</button>
      <button className="btn-primary" onClick={onShowRegister}>Sign Up</button>
    </div>
  </div>
</nav>


      {/* Hero Section */}
      <section className="hero-section hero--dark">
        <div className="hero-content">
          <div className="hero-text">
            <div className="hero-badge">
              <span className="badge-dot">📍</span>
              Bridging Urban-Rural Divide
            </div>

            <h1 className="hero-headline" aria-label="Bridge the Gap Between Urban and Rural Population">
              <span className="headline-line">Bridge the Gap</span>
              <span className="headline-line">Between</span>
              <span className="headline-accent">Urban &amp; Rural</span>
              <span className="headline-line">Population</span>
            </h1>

            <p className="hero-description">
              Empowering rural talent with world-class interview preparation and job opportunities
              to create equal access to career growth.
            </p>
            <p className="hero-description secondary">
              Connect, prepare, and succeed – breaking geographical barriers to unlock your
              professional potential.
            </p>

            <div className="hero-ctas">
              <button className="btn btn-primary btn-lg" onClick={onShowRegister}>
                Get Started
                <span className="btn-arrow">→</span>
              </button>
            </div>
          </div>

          <div className="hero-media">
            <div className="media-surface">
              <img className="hero-img" src="/image.png" alt="People collaborating in a classroom" />
              <div className="media-glow" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Why Choose SkillOHire?</h2>
            <p className="section-subtitle">
              Our platform revolutionizes the hiring process by focusing on what matters most - your skills.
            </p>
          </div>
          
          <div className="features-grid">
            {features.map((feature, index) => (
              <div 
                key={index}
                className={`feature-card ${activeFeature === index ? 'active' : ''}`}
                onMouseEnter={() => setActiveFeature(index)}
              >
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Transform Your Career?</h2>
            <p className="cta-subtitle">
              Join thousands of professionals who have already discovered their perfect opportunities.
            </p>
            <div className="cta-actions">
              <button className="btn btn-primary btn-lg" onClick={onShowRegister}>
                Create Free Account
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-bottom">
            <p>&copy; 2024 SkillOHire. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
