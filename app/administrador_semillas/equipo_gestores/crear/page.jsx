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
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'



const ContentPage = ({
    infoPage = {
        title: 'Agente Gestores - Crear',
        route: '/administrador_semillas/equipo_gestores/crear'
    }
}) => {

    //* context
    const { changeTitle, showNavbar, showLoader } = useContext(AppContext.Context)

    //* hooks
    const router = useRouter()

    //* states
    const [inputValues, setInputValues] = useState({})
    const [listAgentes, setListAgentes] = useState([])
    const [listEquipos, setListEquipos] = useState([])

    //* effects
    useEffect(() => {
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({
            title: infoPage.title,
            routeInfo: infoPage.route
        })
        loadStates()
    }, [])

    //* methods

    const loadStates = async () => {

        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_semillas/estado_caso_semilla`,
            method: 'GET'
        })
        if (status === 'error') {
            console.log(message)
            return false
        }
        setListAgentes(data.agentes)
        setListEquipos(data.equipos)
        showLoader(false)
    }

    const onSuccesResponse = () => {
        Swal.fire({
            icon: 'success',
            title: 'Proceso exitoso',
            text: 'Se actualizo el agente gestor semilla correctamente',
            timer: 2000,
            showConfirmButton: false,
            timerProgressBar: true
        }).then(() => {
            router.push('/administrador_semillas/equipo_gestores')
        })
    }

    const onErrorResponse = () => {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Ha ocurrido un error al crear agente gestor semilla, intenta nuevamente',
            timer: 2000
        })
    }

    const validateForm = () => {

        if (!inputValues.nombreAgenteEquipo) {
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



        if (!inputValues.AgenteEquipo) {
            Swal.fire({
                icon: 'info',
                title: 'Información incompleta',
                text: 'El campo equipo gestor es obligatorio',
                showConfirmButton: false,
                timerProgressBar: true,
                timer: 2500
            })
            return false
        }

        if (!inputValues.estadoAgenteEquipo) {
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
            <MainForm submitText="Guardar" url={`${process.env.NEXT_PUBLIC_API_URL}/administrador_semillas/crear_agente_equipo`} method="POST" onSuccesResponse={onSuccesResponse} onErrorResponse={onErrorResponse} inputsValues={inputValues} onValidate={validateForm} loader={true}>
                <section>
                    <div className={stylesMainForm.sectionTitle}>
                        <h2>Asignar Agente Gestor - Equipo</h2>
                    </div>
                    <div className={stylesMainForm.sectionInputs}>
                        <InputForm label="Nombre Agente Gestor *" name="nombreAgenteEquipo" type="select" specialConf={{

                            options: listAgentes.map(({ idAgenteGestor, nombreGestor }) => ({ code: idAgenteGestor, name: nombreGestor })),
                            setValueState: setInputValues,
                            valueState: inputValues

                        }} />

                        <InputForm label="Equipo Gestor *" name="AgenteEquipo" type="select" specialConf={{

                            options: listEquipos.map(({ idEquipoGestor, nombreEquipoGestor }) =>
                                ({ code: idEquipoGestor, name: nombreEquipoGestor })),

                            setValueState: setInputValues,
                            valueState: inputValues
                        }} />

                        <InputForm label="Estado Semilla Caso *" name="estadoAgenteEquipo" type="select" specialConf={{
                            options: [
                                { code: 'DISPONIBLE', name: 'DISPONIBLE' },
                                { code: 'NO DISPONIBLE', name: 'NO DISPONIBLE' }

                            ],
                            setValueState: setInputValues,
                            valueState: inputValues,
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