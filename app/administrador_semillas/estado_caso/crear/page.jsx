'use client'

import { useContext } from 'react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import MainForm from '@/components/shared/mainForm/mainForm'
import stylesMainForm from '@/components/shared/mainForm/mainform.module.css'
import InputForm from '@/components/shared/inputForm/inputForm'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import Swal from 'sweetalert2'

const ContentPage = ({
    infoPage = {
        title: 'Estado Caso Semilla - Crear',
        route: '/administrador_semillas/estado_caso/crear'
    }
}) => {

    //* context
    const { changeTitle, showNavbar, showLoader } = useContext(AppContext.Context)

    //* hooks
    const router = useRouter()

    //* states
    const [inputValues, setInputValues] = useState({})

    //* effects
    useEffect(() => {
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({
            title: infoPage.title,
            routeInfo: infoPage.route
        })
        showLoader(false)
    }, [])

    //* methods

    const onSuccesResponse = () => {
        Swal.fire({
            icon: 'success',
            title: 'Proceso exitoso',
            text: 'Se ha creado el estaso caso semilla correctamente',
            timer: 2000,
            showConfirmButton: false,
            timerProgressBar: true
        }).then(() => {
            router.push('/administrador_semillas/estado_caso')
        })
    }

    const onErrorResponse = () => {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Ha ocurrido un error al crear estaso caso semilla, intenta nuevamente',
            timer: 2000
        })
    }

    const validateForm = () => {

        console.log(inputValues)

        if (!inputValues.nombreCasoSemilla || inputValues.nombreCasoSemilla.trim() === '') {
            Swal.fire({
                icon: 'info',
                title: 'Información incompleta',
                text: 'El campo nombre estado caso semilla es obligatorio',
                showConfirmButton: false,
                timerProgressBar: true,
                timer: 2500
            })
            return false
        }



        if (!inputValues.estadoSemillaDescripcion || inputValues.estadoSemillaDescripcion.trim() === '') {
            Swal.fire({
                icon: 'info',
                title: 'Información incompleta',
                text: 'El campo descripción es obligatorio',
                showConfirmButton: false,
                timerProgressBar: true,
                timer: 2500
            })
            return false
        }

        if (!inputValues.estadoCasoSemilla) {
            Swal.fire({
                icon: 'info',
                title: 'Información incompleta',
                text: 'Se debe seleccionar el estado.',
                showConfirmButton: false,
                timerProgressBar: true,
                timer: 2500
            })
            return false
        }

        return true
    }

    //* renders
    return (
        <div>
            <MainForm submitText="Guardar" url={`${process.env.NEXT_PUBLIC_API_URL}/administrador_semillas/crear_estado_caso`} method="POST" onSuccesResponse={onSuccesResponse} onErrorResponse={onErrorResponse} inputsValues={inputValues} onValidate={validateForm} loader={true}>
                <section>
                    <div className={stylesMainForm.sectionTitle}>
                        <h2>Estado</h2>
                    </div>
                    <div className={stylesMainForm.sectionInputs}>
                        <InputForm label="Nombre Estado *" name="nombreCasoSemilla" type="text" specialConf={{
                            setValueState: setInputValues,
                            valueState: inputValues
                        }} />

                        <InputForm label="Estado Semilla Caso *" name="estadoCasoSemilla" type="select" specialConf={{
                            options: [
                                { code: 'DISPONIBLE', name: 'DISPONIBLE' },
                                { code: 'NO DISPONIBLE', name: 'NO DISPONIBLE' }

                            ],
                            setValueState: setInputValues,
                            valueState: inputValues,
                        }} />

                        <InputForm label="Descripción *" name="estadoSemillaDescripcion" type="textarea" specialConf={{
                            setValueState: setInputValues,
                            valueState: inputValues
                        }} />
                    </div>

                </section>
            </MainForm>


        </div>
    )
}

ContentPage.propTypes = {
    infoPage: PropTypes.object
}

export default ContentPage