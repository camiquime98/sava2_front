import PropTypes from 'prop-types'
import GetRoute from '@/components/protectedRoute/getRoute'
import Swal from 'sweetalert2'

const ConsumerAPI = async ({
    url,
    method = 'GET',
    headers = {},
    body = null,
    textLoading,
    textMessage,
    isFormData = false 
}) => {
    try {
        Swal.fire({
            title: textLoading || 'Cargando...',
            text: textMessage || 'Espere un momento por favor',
            allowOutsideClick: false,
            showConfirmButton: false,
            willOpen: () => {
                Swal.showLoading()
            },
            allowEscapeKey: false
        })

        const { token } = await GetRoute()
        if (!token || token.trim() === '') {
            Swal.close()
            return {
                status: 'error',
                message: 'Token is not valid',
                data: []
            }
        }

        // Configuración de la petición
        const params = {
            method,
            headers: {
                ...headers,
                Authorization: `token ${token}`,
                'Referrer-Policy': 'no-referrer'
            }
        }

        // esta vuelta es la que tocaria para no crea run consumer especifico 
        if (body && !isFormData) {
            params.headers['Content-Type'] = 'application/json'
            params.body = JSON.stringify(body)
        } else if (isFormData) {
            params.body = body 
        }

        const request = await fetch(url, params)
        const response = await request.json()

        // Manejo de respuestas con error
        if (!request.ok) {
            Swal.close()
            return {
                status: 'error_request',
                message: response.error || 'Error en la solicitud',
                data: response
            }
        }

        Swal.close()
        return {
            status: 'success',
            message: 'Solicitud exitosa',
            data: response
        }
    } catch (error) {
        console.error(error)
        Swal.close()
        return {
            status: 'error',
            message: 'Error en la solicitud',
            data: []
        }
    }
}

ConsumerAPI.propTypes = {
    url: PropTypes.string.isRequired,
    method: PropTypes.string,
    headers: PropTypes.object,
    body: PropTypes.any,
    textLoading: PropTypes.string,
    textMessage: PropTypes.string,
    isFormData: PropTypes.bool
}

export default ConsumerAPI
