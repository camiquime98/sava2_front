'use client'

import { useContext } from 'react'
import { useRouter } from 'next/navigation'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import GetRoute from '@/components/protectedRoute/getRoute'
import Logout from '@/components/protectedRoute/logout'
import Swal from 'sweetalert2'
import stylesMainForm from './mainform.module.css'
const MainForm = ({
    children,
    submitText,
    inputsValues,
    url,
    method,
    onSuccesResponse,
    onErrorResponse,
    headers = {},
    onValidate,
    onSecondFunctionality,
    loader = true,
    showSubmitButtom = true,
    debug,
    useFormData = false
}) => {
    //* context
    const { changeAuthContext, changeUserInfo } = useContext(AppContext.Context)

    //* hooks
    const router = useRouter()

    //* methods
    const handleSubmit = async (event) => {
        event.preventDefault()

        //* debug
        if (debug) {
            console.log(inputsValues)
            return false
        }

        //* execute the second funcionality
        if (onSecondFunctionality) {
            onSecondFunctionality({ url, inputsValues })
            return false
        }

        //* validate function before to send or process data
        if (onValidate) {
            if (!onValidate()) {
                return false
            }
        }

        //* Show loader
        if (loader) {
            Swal.fire({
                title: 'Cargando...',
                text: 'Espere un momento por favor',
                icon: 'info',
                didOpen: () => {
                    Swal.showLoading()
                },
                showConfirmButton: false,
                allowOutsideClick: false,
                allowEscapeKey: false,
                allowEnterKey: false,
                onBeforeOpen: () => {
                    Swal.showLoading()
                }
            })
        }

        //* Get token
        const { token } = await GetRoute()
        if (token === undefined || token === null || token === 'false' || token.trim() === '') {
            onErrorResponse('Token inválido o expirado')

            //* login out
            Logout({
                changeAuthContext,
                changeUserInfo,
                router
            })

            return false
        }

        try {
            //* Prepare request data and headers
            let requestData
            let requestHeaders = {
                ...headers,
                'Authorization': `token ${token}`,
                'Referrer-Policy': 'no-referrer',
            }

            if (useFormData) {
                // Usar FormData para enviar archivos
                requestData = new FormData()

                // Agregar cada campo del formulario al FormData
                Object.entries(inputsValues).forEach(([key, value]) => {
                    // Si es un archivo (File puro)
                    if (value instanceof File) {
                        requestData.append(key, value)
                    }
                    // Si es un array de archivos
                    else if (Array.isArray(value) && value.length > 0 && value[0] instanceof File) {
                        value.forEach(file => {
                            requestData.append(key, file)
                        })
                    }
                    // 🚩🚩 Si es objeto con .file (ej: { file: File, ... }), manda el file 🚩🚩
                    else if (
                        value &&
                        typeof value === 'object' &&
                        value.file instanceof File
                    ) {
                        requestData.append(key, value.file)
                    }
                    // Si es null o undefined, no lo incluimos
                    else if (value === null || value === undefined) {
                        // Skip
                    }
                    // Si es un objeto (no archivo), lo convertimos a JSON string
                    else if (typeof value === 'object' && value !== null) {
                        requestData.append(key, JSON.stringify(value))
                    }
                    // Otros valores (string, number, etc.)
                    else {
                        requestData.append(key, value)
                    }
                })

                // No establecer Content-Type cuando se usa FormData
                delete requestHeaders['Content-Type']

                // Debug - ver qué se está enviando
                console.log('Enviando FormData con estos campos:')
                for (let pair of requestData.entries()) {
                    console.log(pair[0], pair[1] instanceof File ? `${pair[1].name} (${pair[1].type})` : pair[1])
                }
            }

            //* Send request
            const request = await fetch(url, {
                method: method,
                headers: requestHeaders,
                body: requestData
            })

            //* Get response
            const response = await request.json()
            const { status, message, data } = response

            //* Close loader
            if (loader) {
                Swal.close()
            }

            if (status === 'error') {
                onErrorResponse(message)
                return false
            }

            onSuccesResponse(message, data)
        } catch (error) {
            console.error('Error en la petición:', error)

            //* Close loader
            if (loader) {
                Swal.close()
            }

            onErrorResponse('Error al procesar la solicitud. Por favor, intente nuevamente.')
        }
    }

    //* renders
    return (
        <form
            className={stylesMainForm.mainForm}
            onSubmit={handleSubmit}
            encType={useFormData ? 'multipart/form-data' : 'application/x-www-form-urlencoded'}
        >
            <div className={stylesMainForm.sectionFields}>
                {children}
            </div>
            <div className={stylesMainForm.sectionSubmit}>
                {showSubmitButtom && <input type="submit" value={submitText} className="btnSubmit" />}
            </div>
        </form>
    )
}

MainForm.propTypes = {
    children: PropTypes.node,
    submitText: PropTypes.string,
    inputsValues: PropTypes.object.isRequired,
    url: PropTypes.string.isRequired,
    method: PropTypes.string.isRequired,
    onSuccesResponse: PropTypes.func.isRequired,
    onErrorResponse: PropTypes.func.isRequired,
    headers: PropTypes.object,
    onValidate: PropTypes.func,
    onSecondFunctionality: PropTypes.func,
    loader: PropTypes.bool,
    showSubmitButtom: PropTypes.bool,
    debug: PropTypes.bool,
    useFormData: PropTypes.bool
}

export default MainForm