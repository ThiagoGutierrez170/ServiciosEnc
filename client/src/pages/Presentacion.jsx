import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { 
  MapPin, Star, ShieldCheck, Briefcase, Search, Calendar, 
  UserCheck, Menu, X 
} from 'lucide-react';
import valoracionImg from '../assets/valoracionImg.jpeg'; 
import busquedaImg from '../assets/busquedaImg.jpeg';
import agendaImg from '../assets/agendaImg.png';

import './Presentacion.css';

const Presentacion = () => {
  const navegar = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="presentation-container">
      <nav className="navbar">
        <div className="logo">
          <Briefcase size={24} strokeWidth={2.5} />
          <span>Servicios Encarnación</span>
        </div>
        
        <div className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </div> 

        <div className={`nav-buttons ${mobileMenuOpen ? 'open' : ''}`}>
          <button onClick={() => navegar('/login')} className="btn-ghost">
            Iniciar Sesión
          </button>
          <button onClick={() => navegar('/registro')} className="btn-solid">
            Registrarse
          </button>
        </div>
      </nav>

      <header className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Soluciones rápidas para tu hogar en <span className="highlight">Encarnación</span>
          </h1>
          <p className="hero-subtitle">
            La plataforma digital que conecta a clientes con profesionales independientes. 
            Agendamiento, seguridad y valoraciones reales.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Todo desde tu celular, computadora o tableta</h2>
          <p className="section-desc">
            Una interfaz diseñada para que gestionar tus servicios en la web, para que sea tan fácil como enviar un mensaje.
          </p>
        </div>
        
        <div className="screenshot-grid">
          <div className="screenshot-card">
            <div className="fake-phone">
                <img 
                  src={busquedaImg}
                  className="phone-img" 
                  alt="Pantalla de valoración y comentarios de usuarios" 
                />
            </div>
            <div className="caption-box">
              <Search size={18} /> <p>Encuentra por Rubro</p>
            </div>
          </div>

          <div className="screenshot-card">
            <div className="fake-phone">
               <img 
                  src={agendaImg}
                  className="phone-img" 
                  alt="Pantalla de valoración y comentarios de usuarios" 
                />
            </div>
            <div className="caption-box">
              <Calendar size={18} /> <p>Solicita un servicio</p>
            </div>
          </div>

          <div className="screenshot-card">
            <div className="fake-phone">
                <img 
                  src={valoracionImg} 
                  className="phone-img" 
                  alt="Pantalla de valoración y comentarios de usuarios" 
                />
            </div>
            <div className="caption-box">
              <Star size={18} /> <p>Valora y Comenta</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section info-section">
        <div className="info-container">
            <div className="badge">Para Profesionales</div>
            <h2 className="info-title">Impulsa tu trabajo con confianza</h2>
            <p className="info-text">
              Formaliza tu oficio. Al registrarte, obtienes un perfil digital donde los clientes 
              pueden ver tus horarios, ubicación y la calidad de tu trabajo.
            </p>
            <br />
            
            <div className="rule-card">
              <div className="rule-header">
                <ShieldCheck size={28} color="#16a34a" />
                <h3>Tu Reputación es Única</h3>
              </div>
              <p className="section-desc" style={{textAlign: 'left'}}>
                Para garantizar la transparencia en Encarnación, 
                <strong> Nuestro sistema brinda a cada usuario la gestion un único perfil profesional.</strong>
              </p>
              <ul className="benefits-list">
                <li><Briefcase size={18} /> Concentra todas tus valoraciones en un solo lugar.</li>
                <li><MapPin size={18} /> Muestra la ubicación de tu local o lugar de trabajo, si tienes uno.</li>
                <li><UserCheck size={18} /> Control total: Edita, desavilita o reactiva tu perfil cuando quieras.</li>
              </ul>
            </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">¿Por qué usar nuestra plataforma?</h2>
        <div className="feature-grid">
          <div className="feature-card">
            <div className="icon-wrapper"><MapPin size={28} /></div>
            <h3>Talento Local</h3>
            <p className="section-desc" style={{fontSize: '0.95rem'}}>
                Encuentra Profesionales de Encarnación listos para ayudarte.
            </p>
          </div>
          <div className="feature-card">
            <div className="icon-wrapper"><ShieldCheck size={28} /></div>
            <h3>Seguridad y Reportes</h3>
            <p className="section-desc" style={{fontSize: '0.95rem'}}>
                Sistema de reportes y moderación para proteger a ambas partes.
            </p>
          </div>
          <div className="feature-card">
            <div className="icon-wrapper"><Star size={28} /></div>
            <h3>Transparencia</h3>
            <p className="section-desc" style={{fontSize: '0.95rem'}}>
                Lee opiniones reales de otros vecinos antes de contratar.
            </p>
          </div>
        </div>
      </section>

      <footer className="footer">
        <p>&copy; 2026 Sistema de Gestión de Servicios. Encarnación, Paraguay.</p>
      </footer>
    </div>
  );
};

export default Presentacion;