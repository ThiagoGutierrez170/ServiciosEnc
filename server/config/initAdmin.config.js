import { Usuario } from '../src/models/Usuario.model.js';

const initAdmin = async () => {
    try {
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        const nombre = process.env.ADMIN_NOMBRE || 'Super';
        const apellido = process.env.ADMIN_APELLIDO || 'Administrador';
        const telefono = process.env.ADMIN_TELEFONO || '0000000000';

        if (!email || !password) {
            console.error('Advertencia: No se ha especificado el email o la contraseña del administrador.');
            return;
        }

        const usuarioExistente = await Usuario.findOne({ email });
        if (usuarioExistente) {
            return;
        }

        const nuevoAdmin = new Usuario({
            nombre,
            apellido,
            email,
            password, 
            telefono,
            fechaNacimiento: new Date('2000-01-01'),
            rol: 'admin',
            // Ya entra activo
            estado: 'activo',
            // Ya se ha verificado
            verificado: true
        });

        await nuevoAdmin.save();
        console.log(`Usuario administrador creado exitosamente: ${email}`);
    } catch (error) {
        console.error('Error al crear el usuario administrador:', error);
    }
};

export default initAdmin;
