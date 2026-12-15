import { A } from '../components/A.jsx';
import Newsletter from '../components/Newsletter.jsx';
import { useLandingEffects } from './useLandingEffects.js';
import '../styles/landing.css';

export default function Landing() {
  useLandingEffects();
  return (
    <div className="cc-landing">
      <header>
        <nav className="nav">
          <A href="#top" className="logo"><span className="mark">CC</span>Campus Connect</A>
      
          <input type="checkbox" id="menu-check" />
          <ul className="nav-links">
            <li><A href="/features">Features</A></li>
            <li><A href="/how">How it works</A></li>
            <li><A href="/community">Community</A></li>
            <li><A href="/stories">Stories</A></li>
          </ul>
      
          <div className="nav-cta">
            <A href="/login" className="btn btn-ghost">Log in</A>
            <A href="/register" className="btn btn-primary">Join free</A>
            <label className="nav-toggle" htmlFor="menu-check" aria-label="Toggle menu">
              <span></span><span></span><span></span>
            </label>
          </div>
        </nav>
      </header>
      
      <main id="top">
      
        
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <span className="tag-pill">Student Life Platform</span>
              <span className="eyebrow">Built for one campus at a time</span>
              <h1>Your campus, all in one place.</h1>
              <p className="lede">Classes, clubs, events, housing and campus alerts — Campus Connect brings the parts of student life that live in ten different apps into one place your whole school actually uses.</p>
              <div className="hero-cta">
                <A href="/register" className="btn btn-primary">Get your campus set up<span className="btn-arrow" aria-hidden="true">→</span></A>
                <A href="#how" className="btn btn-ghost">See how it works</A>
              </div>
              <p className="hero-note">Free for students. Set up in a week for administrators.</p>
      
              <div className="hero-stats">
                <div><strong>420+</strong><span>Campuses connected</span></div>
                <div><strong>2.1M</strong><span>Students active weekly</span></div>
                <div><strong>38K</strong><span>Clubs &amp; study groups</span></div>
              </div>
            </div>
      
            <div className="hero-visual">
              <div className="card-schedule">
                <div className="card-top">
                  <span className="card-title">This week</span>
                  <div className="dot-row"><span></span><span></span><span></span></div>
                </div>
                <div className="sched-grid">
                  <div></div>
                  <div className="day">Mon</div><div className="day">Tue</div><div className="day">Wed</div><div className="day">Thu</div><div className="day">Fri</div>
      
                  <div className="hr">9a</div>
                  <div className="cell on"></div><div className="cell"></div><div className="cell on"></div><div className="cell"></div><div className="cell on"></div>
      
                  <div className="hr">11a</div>
                  <div className="cell"></div><div className="cell crim"></div><div className="cell"></div><div className="cell crim"></div><div className="cell"></div>
      
                  <div className="hr">1p</div>
                  <div className="cell ink"></div><div className="cell"></div><div className="cell ink"></div><div className="cell"></div><div className="cell"></div>
      
                  <div className="hr">3p</div>
                  <div className="cell"></div><div className="cell"></div><div className="cell"></div><div className="cell on"></div><div className="cell"></div>
                </div>
              </div>
      
              <div className="float-chip chip-a">
                <span className="chip-icon">
                  <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                </span>
                <div><strong>Housing office</strong><small>Water shut off, 2–4pm today</small></div>
              </div>
      
              <div className="float-chip chip-b">
                <span className="chip-icon">
                  <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                </span>
                <div><strong>Climbing Club</strong><small>14 people going Saturday</small></div>
              </div>
            </div>
          </div>
        </section>
      
        
        <div className="trust-strip">
          <div className="wrap trust-strip-inner">
            <span className="trust-label">Live on campuses like</span>
            <ul className="trust-list">
              <li>Northfield State</li>
              <li>Lakeside College</li>
              <li>Riverbend University</li>
              <li>Cedar Grove Tech</li>
              <li>Ashwood Institute</li>
            </ul>
          </div>
        </div>
      
        
        <section className="features" id="features">
          <div className="wrap">
            <div className="section-head">
              <span className="eyebrow">Everything, actually together</span>
              <h2>One app instead of ten logins.</h2>
              <p>Campus Connect replaces the scattered spreadsheets, group chats and bulletin boards with a single place built around how a semester actually moves.</p>
            </div>
      
            <div className="feature-grid">
              <A href="/classes" className="feature-card" style={{display:'block',color:'inherit',textDecoration:'none'}}>
                <div className="feature-icon" aria-hidden="true" style={{color:'var(--gold)',fontSize:'1.4rem',fontWeight:'800'}}>▦</div>
                <h3>Live class schedules</h3>
                <p>View your weekly timetable, class timings and academic schedule.</p>
                <p style={{marginTop:'18px',color:'var(--crimson)',fontWeight:'700',fontSize:'.82rem'}}>Open module →</p>
              </A>
              <A href="/clubs" className="feature-card" style={{display:'block',color:'inherit',textDecoration:'none'}}>
                <div className="feature-icon" aria-hidden="true" style={{color:'var(--gold)',fontSize:'1.4rem',fontWeight:'800'}}>♧</div>
                <h3>Clubs &amp; study groups</h3>
                <p>Discover student communities, join clubs and find people who share your interests.</p>
                <p style={{marginTop:'18px',color:'var(--crimson)',fontWeight:'700',fontSize:'.82rem'}}>Open module →</p>
              </A>
              <A href="/events" className="feature-card" style={{display:'block',color:'inherit',textDecoration:'none'}}>
                <div className="feature-icon" aria-hidden="true" style={{color:'var(--gold)',fontSize:'1.4rem',fontWeight:'800'}}>▣</div>
                <h3>Campus events feed</h3>
                <p>Explore campus meetups, cultural nights, guest lectures and hackathons.</p>
                <p style={{marginTop:'18px',color:'var(--crimson)',fontWeight:'700',fontSize:'.82rem'}}>Open module →</p>
              </A>
              <A href="/housing" className="feature-card" style={{display:'block',color:'inherit',textDecoration:'none'}}>
                <div className="feature-icon" aria-hidden="true" style={{color:'var(--gold)',fontSize:'1.4rem',fontWeight:'800'}}>⌂</div>
                <h3>Housing &amp; roommates</h3>
                <p>Browse student room listings and publish your own accommodation listing.</p>
                <p style={{marginTop:'18px',color:'var(--crimson)',fontWeight:'700',fontSize:'.82rem'}}>Open module →</p>
              </A>
              <A href="/alerts" className="feature-card" style={{display:'block',color:'inherit',textDecoration:'none'}}>
                <div className="feature-icon" aria-hidden="true" style={{color:'var(--gold)',fontSize:'1.4rem',fontWeight:'800'}}>♧</div>
                <h3>Real campus alerts</h3>
                <p>Read campus announcements, service updates and important notices.</p>
                <p style={{marginTop:'18px',color:'var(--crimson)',fontWeight:'700',fontSize:'.82rem'}}>Open module →</p>
              </A>
              <A href="/marketplace" className="feature-card" style={{display:'block',color:'inherit',textDecoration:'none'}}>
                <div className="feature-icon" aria-hidden="true" style={{color:'var(--gold)',fontSize:'1.4rem',fontWeight:'800'}}>◇</div>
                <h3>Textbook &amp; gear marketplace</h3>
                <p>Browse student listings and publish books, calculators and useful campus items.</p>
                <p style={{marginTop:'18px',color:'var(--crimson)',fontWeight:'700',fontSize:'.82rem'}}>Open module →</p>
              </A>
      </div>
          </div>
        </section>
      
        
        <div className="mid-cta">
          <div className="wrap mid-cta-inner">
            <p><strong>Already convinced?</strong> Skip ahead — your campus can be live within a week.</p>
            <A href="/register" className="btn btn-primary btn-small">Get started<span className="btn-arrow" aria-hidden="true">→</span></A>
          </div>
        </div>
      
        
        <section className="how" id="how">
          <div className="wrap">
            <div className="section-head">
              <span className="eyebrow">Getting started</span>
              <h2>Set up in three steps.</h2>
              <p>No new email address, no separate password to remember. Campus Connect signs you in with the school account you already have.</p>
            </div>
      
            <div className="how-grid">
              <div className="how-step">
                <div className="how-num">1</div>
                <h3>Verify with your school email</h3>
                <p>Sign in with your .edu address so we know you're really a student here — no strangers, no bots, no outside noise.</p>
              </div>
              <div className="how-step">
                <div className="how-num">2</div>
                <h3>Pull in your schedule</h3>
                <p>Import your class timetable in one step so events, study groups and roommate plans automatically work around your day.</p>
              </div>
              <div className="how-step">
                <div className="how-num">3</div>
                <h3>Find your people</h3>
                <p>Follow your clubs, join a couple of study groups, and let the feed start surfacing what's actually relevant to your week.</p>
              </div>
            </div>
          </div>
        </section>
      
        
        <section className="stats-band" id="stats">
          <div className="wrap">
            <div className="stats-grid">
              <div><strong>420+</strong><span>Campuses live across the country</span></div>
              <div><strong>93%</strong><span>Of students active by week 3</span></div>
              <div><strong>11 min</strong><span>Average setup time per student</span></div>
              <div><strong>4.8/5</strong><span>Average rating from student unions</span></div>
            </div>
          </div>
        </section>
      
        
        <section className="testimonials" id="testimonials">
          <div className="wrap">
            <div className="section-head">
              <span className="eyebrow">From students, not marketing</span>
              <h2>What people say once they've actually used it.</h2>
            </div>
      
            <div className="quote-grid">
              <div className="quote-card">
                <p className="msg">"I found my apartment's third roommate and my thesis study group in the same week, both through Campus Connect."</p>
                <div className="quote-person">
                  <div className="avatar">MR</div>
                  <div><strong>Maya R.</strong><span>Junior, Environmental Science</span></div>
                </div>
              </div>
              <div className="quote-card">
                <p className="msg">"Our club's attendance doubled once people could actually find us in the events feed instead of a flyer on a corkboard."</p>
                <div className="quote-person">
                  <div className="avatar">DT</div>
                  <div><strong>Devon T.</strong><span>Club President, Robotics Society</span></div>
                </div>
              </div>
              <div className="quote-card">
                <p className="msg">"The shuttle delay alert saved me from standing in the rain for twenty minutes. Small thing, but I check it every morning now."</p>
                <div className="quote-person">
                  <div className="avatar">PK</div>
                  <div><strong>Priya K.</strong><span>Sophomore, Nursing</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      
        
        <section id="join" style={{paddingTop:'0'}}>
          <div className="cta-band">
            <h2>Bring Campus Connect to your school.</h2>
            <A href="/register" className="btn btn-primary">Start your campus for free<span className="btn-arrow" aria-hidden="true">→</span></A>
          </div>
        </section>
      
      </main>
      
      <footer>
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-brand">
              <A href="#top" className="logo"><span className="mark">CC</span>Campus Connect</A>
              <p>The one place students on your campus check every day — schedules, clubs, events, housing and alerts, together.</p>
              <Newsletter />
            </div>
            <div className="footer-col">
              <h4>Product</h4>
              <ul>
                <li><A href="/features">Features</A></li>
                <li><A href="/how">How it works</A></li>
                <li><A href="#">For administrators</A></li>
                <li><A href="#">Security</A></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Community</h4>
              <ul>
                <li><A href="#testimonials">Student stories</A></li>
                <li><A href="#">Ambassador program</A></li>
                <li><A href="#">Campus directory</A></li>
                <li><A href="#">Events calendar</A></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Support</h4>
              <ul>
                <li><A href="#">Help center</A></li>
                <li><A href="#">Contact us</A></li>
                <li><A href="#">Report an issue</A></li>
                <li><A href="#">Trust &amp; safety</A></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>©️ 2026 Campus Connect. Made for students, by students.</span>
            <div className="legal">
              <A href="#">Privacy</A>
              <A href="#">Terms</A>
              <A href="#">Accessibility</A>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
