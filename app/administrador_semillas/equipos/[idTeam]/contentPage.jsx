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

const ContentPage = ({ rowTeam }, {
    infoPage = {
        title: 'Equipo de Gestores - Editar',
        route: '/administrador_semillas/equipos/crear'
    }
}) => {

    //* context
    const { changeTitle, showNavbar, showLoader } = useContext(AppContext.Context)

    //* hooks
    const router = useRouter()

    const { idTeam } = rowTeam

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
        loadTeams()

    }, [])


    const loadTeams = async () => {
        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_semillas/equipos/${idTeam}`
        })
        if (status === 'error') {
            console.log(message)
            showLoader(false)
            return false
        }
        setInputValues(
            {
                nombreGestor: data.nombreGestor,
                estadoGestor: data.estadoGestor,
                estadoDescripcion: data.estadoDescripcion
            }
        )
        showLoader(false)

    }


    //* methods

    const onSuccesResponse = () => {
        Swal.fire({
            icon: 'success',
            title: 'Proceso exitoso',
            text: 'Se ha actualizado el equipo gestor',
            timer: 2500,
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
            text: 'Ha ocurrido un error al actulizar el equipo gestor, intenta nuevamente',
            timer: 2500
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
            <MainForm submitText="Guardar" url={`${process.env.NEXT_PUBLIC_API_URL}/administrador_semillas/actualizar_equipo_gestor/${idTeam}`} method="PUT" onSuccesResponse={onSuccesResponse} onErrorResponse={onErrorResponse} inputsValues={inputValues} onValidate={validateForm} loader={true}>
                <section>
                    <div className={stylesMainForm.sectionTitle}>
                        <h2>Equipo Gestores</h2>
                    </div>
                    <div className={stylesMainForm.sectionInputs}>
                        <InputForm label="Nombre Equipo" name="nombreGestor" type="text" valueProp={inputValues.nombreGestor} required={false} specialConf={{
                            setValueState: setInputValues,
                            valueState: inputValues
                        }} />

                        <InputForm label="Estado" name="estadoGestor" type="select" valueProp={inputValues.estadoGestor} required={false} specialConf={{
                            options: [
                                { code: 'DISPONIBLE', name: 'DISPONIBLE' },
                                { code: 'NO DISPONIBLE', name: 'NO DISPONIBLE' }

                            ],
                            setValueState: setInputValues,
                            valueState: inputValues,
                        }} />

                        <InputForm label="Descripción*" name="estadoDescripcion" type="textarea" valueProp={inputValues.estadoDescripcion} required={false} specialConf={{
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
    infoPage: PropTypes.object,
    rowTeam: PropTypes.object
}

export default ContentPage