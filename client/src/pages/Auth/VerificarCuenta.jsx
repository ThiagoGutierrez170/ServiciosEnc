import { useState } from 'react';
import { useAuth } from '../../context/useAuth';
import VerificarCuentaModal from './VerificarCodigo';
import CambiarEmailModal from './CambiarCorreo';

const VerificarCuenta = () => {
    const { user } = useAuth();
    const [step, setStep] = useState('verificar');

    if (!user) return null;

    return (
        <>
        {step === 'verificar' && (
            <VerificarCuentaModal
            email={user.email}
            onVerified={() => window.location.href = '/home'}
            onChangeEmailClick={() => setStep('cambiarEmail')}
            />
        )}

        {step === 'cambiarEmail' && (
            <CambiarEmailModal
            currentEmail={user.email}
            onEmailUpdated={() => setStep('verificar')}
            onCancel={() => setStep('verificar')}
            />
        )}
        </>
    );
};

export default VerificarCuenta;
