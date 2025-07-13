'use client'

import { useContext } from 'react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import PropTypes from 'prop-types'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import AppContext from '@/context/appContext'
import MainForm from '@/components/shared/mainForm/mainForm'
import stylesMainForm from '@/components/shared/mainForm/mainform.module.css'
import InputForm from '@/components/shared/inputForm/inputForm'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import Swal from 'sweetalert2'

const ContentPage = ({ rowState }, {
    infoPage = {
        title: 'Equipo de Gestores - Editar',
        route: '/administrador_semillas/equipo_gestores/crear'
    }
}) => {

    //* context
    const { changeTitle, showNavbar, showLoader } = useContext(AppContext.Context)

    //* hooks
    const router = useRouter()

    const { idState } = rowState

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
        loadTeams()

    }, [])


    const loadTeams = async () => {
        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_semillas/equipo_gestores_agente/${idState}`,
        })
        if (status === 'error') {
            console.log(message)
            showLoader(false)
            return false
        }
        setInputValues(
            {
                nombreAgenteEquipo: data.nombreAgenteEquipo,
                AgenteEquipo: data.AgenteEquipo,
                estadoAgenteEquipo: data.estadoAgenteEquipo
            }
        )
        showLoader(false)

    }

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
    }


    //* methods

    const onSuccesResponse = () => {
        Swal.fire({
            icon: 'success',
            title: 'Proceso exitoso',
            text: 'Se ha actualizado el estado caso semilla',
            timer: 2500,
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
            text: 'Ha ocurrido un error al actulizar el equipo gestor, intenta nuevamente',
            timer: 2500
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
            <MainForm submitText="Guardar" url={`${process.env.NEXT_PUBLIC_API_URL}/administrador_semillas/actualizar_agente_gestor/${idState}`} method="PUT" onSuccesResponse={onSuccesResponse} onErrorResponse={onErrorResponse} inputsValues={inputValues} onValidate={validateForm} loader={true}>
                <section>
                    <div className={stylesMainForm.sectionTitle}>
                        <h2>Asignar Agente Gestor - Equipo</h2>
                    </div>
                    <div className={stylesMainForm.sectionInputs}>
                        <InputForm
                            label="Nombre Agente Gestor *"
                            name="nombreAgenteEquipo"
                            type="select"
                            valueProp={inputValues.nombreAgenteEquipo}
                            specialConf={{
                                options: listAgentes.map(({ idAgenteGestor, nombreGestor }) => {
                                    return {
                                        code: idAgenteGestor,
                                        name: nombreGestor
                                    }
                                }),
                                setValueState: setInputValues,
                                valueState: inputValues
                            }}
                        />


                        <InputForm label="Equipo Gestor *" name="AgenteEquipo" type="select" valueProp={inputValues.AgenteEquipo} specialConf={{

                            options: listEquipos.map(({ idEquipoGestor, nombreEquipoGestor }) =>
                                ({ code: idEquipoGestor, name: nombreEquipoGestor })),

                            setValueState: setInputValues,
                            valueState: inputValues
                        }} />

                        <InputForm label="Estado Semilla Caso *" valueProp={inputValues.estadoAgenteEquipo} name="estadoAgenteEquipo" type="select" specialConf={{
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
    infoPage: PropTypes.object,
    rowState: PropTypes.object
}

export default ContentPage