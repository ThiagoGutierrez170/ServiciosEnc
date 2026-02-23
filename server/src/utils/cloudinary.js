import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';

cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET 
});

// se utiliza la memoria RAM, para que funcione en Railway
const storage = multer.memoryStorage();
export const upload = multer({ storage });

// Función para enviar el archivo directamente a Cloudinary
export const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'servicios-encarnacion/usuarios',
        gravity: "face",
        crop: "fill",
        width: 500,
        height: 500,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};

export default cloudinary;