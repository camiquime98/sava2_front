// useVisitorRegister.js
import { useContext } from 'react'
import AppContext from '@/context/appContext'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'

/**
 * Custom hook para registrar la visita del usuario logeado.
 *
 * @returns {Function} Una función para registrar la visita.
 */
export default function useRegisterVisit() {
    // Accede al contexto usando useContext
    const { appState } = useContext(AppContext.Context)
    const { userInfo } = appState

    /**
     * Función para registrar la visita del usuario.
     * @param {string} moduleName - El nombre del módulo o vista.
     */
    const registerVisit = async (moduleName) => {
        try {
            if (!userInfo || !userInfo.id || !userInfo.role) {
                throw new Error('Información del usuario no disponible')
            }

            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/contador_visitas_modulo/registrar/${userInfo.id}`,
                method: 'POST',
                body: {
                    rolName: userInfo.role,
                    moduleName,
                },
            })

            if (response.status === 'error') {
                throw new Error(response.message || 'Error al registrar la visita')
            }

            console.log('Visita registrada con éxito')
        } catch (error) {
            console.error('Error al registrar la visita:', error.message)
        }
    }

    return registerVisit
}