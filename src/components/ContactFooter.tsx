import React, { useState } from 'react';
import './ContactFooter.css';

export interface ContactFooterProps {
  onBackToTop?: () => void;
  className?: string;
}

export function ContactFooter({
  onBackToTop,
  className = '',
}: ContactFooterProps) {
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSubmitted(true);
  };

  const handleTopClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onBackToTop) {
      onBackToTop();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer aria-label="Contact" className={`custom-footer ${className}`}>
      <div className="frame">
        <section className="invite">
          <h1>
            Lets Get In <strong>Touch!</strong>
          </h1>
          <form className={submitted ? 'submitted' : ''} onSubmit={handleSubmit}>
            <div className="email-entry">
              <input
                type="email"
                name="email"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
                aria-label="Your Email"
                placeholder="Your Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitted}
                required
              />
              <button
                type="submit"
                aria-label="Submit email address"
                className="submit-btn"
                disabled={submitted}
              >
                <img src="/footer-assets/arrow.svg" alt="" />
              </button>
            </div>
            <div className="email-reply" role="status">
              will get back to you!
            </div>
          </form>
        </section>

        <div className="art" aria-hidden="true">
          <div className="outline" />
          <div className="crop">
            <img src="/footer-assets/sun.png" alt="" />
          </div>
        </div>

        <dl>
          <div>
            <dt>Mail</dt>
            <dd>
              <a href="mailto:spraspra38@gmail.com">spraspra38@gmail.com</a>
            </dd>
          </div>
          <div>
            <dt>Follow me</dt>
            <dd>
              <a href="https://www.instagram.com/with_spark_/" target="_blank" rel="noopener noreferrer">
                Instagram
              </a>{' '}
              |{' '}
              <a href="https://www.linkedin.com/in/suraj-prakhar" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>{' '}
              |{' '}
              <a href="https://medium.com/" target="_blank" rel="noopener noreferrer">
                Medium
              </a>
            </dd>
          </div>
          <div>
            <dt>Join the other side</dt>
            <dd>
              <a href="https://roughwork001.framer.website" target="_blank" rel="noopener noreferrer">
                roughwork001.framer.website
              </a>
            </dd>
          </div>
          <div>
            <dt>Contact me</dt>
            <dd>
              <a href="tel:+917070857067">+91 7070857067</a>
            </dd>
          </div>
        </dl>

        <button type="button" className="top" onClick={handleTopClick} aria-label="Back to top">
          Back to top <span>↑</span>
        </button>
      </div>
    </footer>
  );
}
