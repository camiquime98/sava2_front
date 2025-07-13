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
        title: 'Equipo de Gestores - Crear',
        route: '/administrador_semillas/equipos/crear'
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
            text: 'Se ha creado el equipo gestor correctamente',
            timer: 2000,
            showConfirmButton: false,
            timerProgressBar: true
        }).then(() => {
            router.push('/administrador_semillas/equipos')
        })
    }

    const onErrorResponse = () => {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Ha ocurrido un error al crear equipo gestor, intenta nuevamente',
            timer: 2000
        })
    }

    const validateForm = () => {

        console.log(inputValues)

        if (!inputValues.nombreGestor || inputValues.nombreGestor.trim() === '') {
            Swal.fire({
                icon: 'info',
                title: 'Información incompleta',
                text: 'El campo nombre equipo gestor es obligatorio',
                showConfirmButton: false,
                timerProgressBar: true,
                timer: 2500
            })
            return false
        }



        if (!inputValues.estadoDescripcion || inputValues.estadoDescripcion.trim() === '') {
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

        if (!inputValues.estadoGestor) {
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
            <MainForm submitText="Guardar" url={`${process.env.NEXT_PUBLIC_API_URL}/administrador_semillas/crear_equipo_gestor`} method="POST" onSuccesResponse={onSuccesResponse} onErrorResponse={onErrorResponse} inputsValues={inputValues} onValidate={validateForm} loader={true}>
                <section>
                    <div className={stylesMainForm.sectionTitle}>
                        <h2>Equipo Gestores</h2>
                    </div>
                    <div className={stylesMainForm.sectionInputs}>
                        <InputForm label="Nombre Equipo *" name="nombreGestor" type="text" specialConf={{
                            setValueState: setInputValues,
                            valueState: inputValues
                        }} />

                        <InputForm label="Estado *" name="estadoGestor" type="select" specialConf={{
                            options: [
                                { code: 'DISPONIBLE', name: 'DISPONIBLE' },
                                { code: 'NO DISPONIBLE', name: 'NO DISPONIBLE' }

                            ],
                            setValueState: setInputValues,
                            valueState: inputValues,
                        }} />

                        <InputForm label="Descripción *" name="estadoDescripcion" type="textarea" specialConf={{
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