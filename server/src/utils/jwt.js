import jwt from 'jsonwebtoken';

export function generateToken(payload) {
    return new Promise((resolve, reject) => {
        jwt.sign(
            payload, 
            process.env.JWT_SECRET, 
            { expiresIn: '7d' }, 
            (err, token) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(token);
                }
            }
        );
    });
}
