
export const validateSchema = (schema) => (req, res, next) => {
    try{
        schema.parse(req.body);
        next();
    } catch (error) {
        const issues = error.issues || [];
        const messages = issues.map(err => err.message);
        return res.status(400).json({
            ok: false,
            message: messages.length > 0 
                ? messages.join('. ') 
                : 'Error de validación de datos',
            error: messages
        });
    }
};