import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  GraduationCap,
  MapPin,
  Monitor,
  Phone,
  Sparkles,
} from "lucide-react";
import Brand from "./Brand.jsx";

const classCards = ["5", "6", "7", "8", "9", "10", "11", "12"];

export default function LandingPage({ onSignIn, onSignUp, user, onDashboard }) {
  return (
    <div className="landing-page">
      <header className="site-header">
        <div className="container header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            <a href="#programs">Our classes</a>
            <a href="#approach">Our approach</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="header-actions">
            {user ? (
              <button className="button button-primary button-small" onClick={onDashboard}>
                My learning space <ArrowRight size={16} />
              </button>
            ) : (
              <>
                <button className="button button-quiet" onClick={onSignIn}>Sign in</button>
                <button className="button button-primary button-small" onClick={onSignUp}>
                  Join a class <ArrowRight size={16} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-dot" /> A brighter way to learn maths</div>
              <h1>Small steps.<br /><em>Big</em> understanding.</h1>
              <p className="hero-description">
                Clear explanations, steady practice, and a teacher who makes every
                maths problem feel possible.
              </p>
              <div className="hero-actions">
                <button className="button button-primary" onClick={onSignUp}>
                  Start learning <ArrowRight size={17} />
                </button>
                <a className="text-link" href="#programs">Explore classes <ArrowDownRight size={17} /></a>
              </div>
              <div className="hero-proof">
                <div className="proof-avatars" aria-hidden="true">
                  <span>P</span><span>M</span><span>A</span><span>+</span>
                </div>
                <p><strong>Thoughtful maths support</strong><br />for Classes 5–12</p>
              </div>
            </div>

            <div className="hero-art" aria-label="Mathematics learning illustration">
              <div className="art-grid" />
              <div className="art-circle art-circle-one" />
              <div className="art-circle art-circle-two" />
              <div className="math-card math-card-main">
                <div className="math-card-top"><span className="mini-label">TODAY’S LITTLE WIN</span><Sparkles size={18} /></div>
                <div className="equation">x + 7 <span>=</span> 19</div>
                <div className="equation-answer"><span className="answer-check"><Check size={15} /></span> x = 12</div>
                <div className="progress-track"><span /></div>
                <div className="math-card-foot"><span>Algebra basics</span><span>Step 3 of 4</span></div>
              </div>
              <div className="float-note note-top"><Calculator size={17} /><span>Learn it<br /><b>your way</b></span></div>
              <div className="float-note note-bottom"><BookOpen size={17} /><span>Practice that<br /><b>makes sense</b></span></div>
              <div className="art-caption"><span className="caption-line" /> Confidence grows one concept at a time</div>
            </div>
          </div>
        </section>

        <section className="trust-strip">
          <div className="container trust-inner">
            <span>Built for real learning</span>
            <div className="trust-item"><Check size={15} /> CBSE</div>
            <div className="trust-item"><Check size={15} /> ICSE</div>
            <div className="trust-item"><Check size={15} /> IGCSE</div>
            <div className="trust-item"><Monitor size={15} /> Online & in-person</div>
          </div>
        </section>

        <section className="section programs-section" id="programs">
          <div className="container">
            <div className="section-heading">
              <div>
                <div className="eyebrow">THE RIGHT SUPPORT, AT EVERY STAGE</div>
                <h2>Find your next<br /><em>aha moment.</em></h2>
              </div>
              <p>From building strong foundations to preparing for board exams, learn at a pace that feels right for you.</p>
            </div>
            <div className="class-grid">
              {classCards.map((grade, index) => (
                <button
                  className={`class-tile ${grade === "9" ? "class-tile-featured" : ""}`}
                  key={grade}
                  onClick={() => onSignUp(grade)}
                  aria-label={`Join Class ${grade} mathematics`}
                >
                  <span className="class-number">{grade}</span>
                  <span className="class-label">Class {grade}</span>
                  <span className="class-arrow"><ArrowRight size={16} /></span>
                  {index === 7 && <span className="class-tag">Board prep</span>}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="section approach-section" id="approach">
          <div className="container approach-grid">
            <div className="approach-visual">
              <div className="approach-stamp"><GraduationCap size={24} /><span>Learn with<br />confidence</span></div>
              <div className="approach-quote">“Understanding<br />comes before<br /><em>memorising.</em>”</div>
              <div className="approach-caption">A patient, personal approach to every problem.</div>
              <div className="approach-shape" />
            </div>
            <div className="approach-copy">
              <div className="eyebrow">MEET YOUR TEACHER</div>
              <h2>Maths, with a little more <em>meaning.</em></h2>
              <p>
                At Sai Success Point, Praveen Batra helps students build the
                confidence to ask questions, understand the “why”, and solve
                problems independently.
              </p>
              <div className="approach-list">
                <div><span className="list-check"><Check size={14} /></span><span>Concept-first explanations</span></div>
                <div><span className="list-check"><Check size={14} /></span><span>Guided practice for every level</span></div>
                <div><span className="list-check"><Check size={14} /></span><span>CBSE, ICSE & IGCSE mathematics</span></div>
              </div>
              <button className="button button-outline" onClick={onSignUp}>Meet us in class <ArrowRight size={16} /></button>
            </div>
          </div>
        </section>

        <section className="section format-section">
          <div className="container format-inner">
            <div>
              <div className="eyebrow">LEARNING THAT FITS YOUR LIFE</div>
              <h2>Good teaching.<br /><em>Your preferred place.</em></h2>
            </div>
            <div className="format-cards">
              <div className="format-card">
                <span className="format-icon"><Monitor size={20} /></span>
                <h3>Learn online</h3>
                <p>Join from home with focused lessons and personal guidance.</p>
              </div>
              <div className="format-card format-card-dark">
                <span className="format-icon"><BookOpen size={20} /></span>
                <h3>Learn in person</h3>
                <p>Build your skills in a welcoming, supportive classroom.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="container footer-main">
          <div className="footer-brand">
            <Brand light />
            <p>Helping students find clarity<br />and confidence in mathematics.</p>
          </div>
          <div className="footer-contact">
            <div className="eyebrow">COME SAY HELLO</div>
            <a href="tel:9810518184"><Phone size={16} /> 98105 18184</a>
            <p><MapPin size={16} /><span>Hno 169, Second Floor, Back Side,<br />Ashoka Enclave 1, Sector 34,<br />Faridabad, Haryana 121003</span></p>
          </div>
          <div className="footer-cta">
            <span>Ready for a new perspective?</span>
            <button className="button button-light" onClick={onSignUp}>Start your journey <ArrowRight size={16} /></button>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Sai Success Point</span>
          <span>Mathematics for Classes 5–12 · CBSE · ICSE · IGCSE</span>
        </div>
      </footer>
    </div>
  );
}
