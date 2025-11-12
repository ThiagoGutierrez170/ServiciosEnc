
export const validarFechaNacimiento = (dateString) => {
    const minAge = 10; // Edad mínima requerida
    const maxAge = 100; // Edad máxima permitida

    const fechaNacimiento = new Date(dateString);

    if (isNaN(fechaNacimiento)) {
        return false;
    }

    const today = new Date();

    const minAgeDate = new Date(
        today.getFullYear() - minAge,
        today.getMonth(),
        today.getDate()
    );

    if (fechaNacimiento > minAgeDate) {
        return false;
    }

    const maxAgeDate = new Date(
        today.getFullYear() - maxAge,
        today.getMonth(),
        today.getDate()
    );

    if (fechaNacimiento < maxAgeDate) {
        return false;
    }

    return true;
};