import { useState } from 'react';
import { useAuth } from '../../context/useAuth';
import VerificarCuentaModal from './VerificarCodigo';
import CambiarEmailModal from './CambiarCorreo';

const VerificarCuenta = () => {
    const { user } = useAuth();
    const [step, setStep] = useState('verificar');

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            {step === 'verificar' && (
                <VerificarCuentaModal
                    email={user.email}
                    onVerified={() => window.location.href = '/home'}
                    onChangeEmailClick={() => setStep('cambiarEmail')}
                    isStandalone={true}
                />
            )}

            {step === 'cambiarEmail' && (
                <CambiarEmailModal
                    currentEmail={user.email}
                    onEmailUpdated={() => setStep('verificar')}
                    onCancel={() => setStep('verificar')}
                />
            )}
        </div>
    );
};

export default VerificarCuenta;