import Navbar from '../components/Navbar';

const Home = () => {
  return (
    <div className="min-h-screen bg-gray-100">

      <main className="px-4 py-10 flex flex-col items-center text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6">
          Servicios Encarnación
        </h2>

        <p className="text-gray-600 max-w-md mb-4">
          Encuentra profesionales cerca de tu ubicación mediante nuestro sistema de geolocalización.
        </p>

        <p className="text-gray-600 max-w-md">
          Toma decisiones informadas leyendo los comentarios y calificaciones de otros clientes.
        </p>
      </main>
    </div>
  );
};

export default Home;
