import { useNavigate } from 'react-router-dom';

const Presentacion = () => {
  const navegar = useNavigate();

  return (
    <div style={styles.container}>
      <header style={styles.hero}>
        <h1 style={styles.heroTitle}>Conecta con Profesionales de Confianza</h1>
        <p style={styles.heroSubtitle}>
          La plataforma para solicitar, gestionar y valorar servicios profesionales en un solo lugar.
        </p>
        <div style={styles.buttonGroup}>
          <button onClick={() => navegar('/login')} style={styles.btnPrimary}>
            Iniciar Sesión
          </button>
          <button onClick={() => navegar('/registro')} style={styles.btnSecondary}>
            Crear Cuenta
          </button>
        </div>
      </header>

      <section style={styles.infoSection}>

        <div style={styles.card}>
          <div style={styles.icon}>📍</div>
          <h3>Servicios Locales</h3>
          <p>Encuentra profesionales aqui en Encarnación segun tus necesidades.</p>
        </div>

        <div style={styles.card}>
          <div style={styles.icon}>⭐</div>
          <h3>Sistema de Valoración</h3>
          <p>Toma decisiones informadas para contratar a profesionales, leyendo los comentarios y calificaciones de otros clientes.</p>
        </div>
      </section>

      <section style={styles.features}>
        <h2 style={styles.sectionTitle}>¿Por qué elegirnos?</h2>
        <ul style={styles.featureList}>
          <li>✅ Gestión transparente de solicitudes de servicio.</li>
          <li>✅ Historial completo de tus servicios finalizados.</li>
          <li>✅ Soporte técnico y sistema de apelaciones ante conflictos.</li>
        </ul>
      </section>

      <footer style={styles.footer}>
        <p>&copy; 2026 Sistema de Gestión de Servicios - Todos los derechos reservados.</p>
      </footer>
    </div>
  );
};

const styles = {
  container: {
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    color: '#333',
    lineHeight: '1.6',
  },
  hero: {
    backgroundColor: '#007bff',
    color: 'white',
    padding: '4rem 2rem',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: '2.5rem',
    marginBottom: '1rem',
  },
  heroSubtitle: {
    fontSize: '1.2rem',
    maxWidth: '600px',
    marginBottom: '2rem',
  },
  buttonGroup: {
    display: 'flex',
    gap: '1rem',
  },
  btnPrimary: {
    padding: '0.8rem 2rem',
    backgroundColor: 'white',
    color: '#007bff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '1rem',
  },
  btnSecondary: {
    padding: '0.8rem 2rem',
    backgroundColor: 'transparent',
    color: 'white',
    border: '2px solid white',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '1rem',
  },
  infoSection: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '2rem',
    padding: '4rem 2rem',
    backgroundColor: '#f4f7f6',
  },
  card: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    textAlign: 'center',
    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
  },
  icon: {
    fontSize: '3rem',
    marginBottom: '1rem',
  },
  features: {
    padding: '4rem 2rem',
    textAlign: 'center',
    maxWidth: '800px',
    margin: '0 auto',
  },
  sectionTitle: {
    marginBottom: '2rem',
    fontSize: '2rem',
  },
  featureList: {
    listStyle: 'none',
    padding: 0,
    textAlign: 'left',
    fontSize: '1.1rem',
  },
  footer: {
    textAlign: 'center',
    padding: '2rem',
    backgroundColor: '#333',
    color: 'white',
    marginTop: '2rem',
  },
};

export default Presentacion;