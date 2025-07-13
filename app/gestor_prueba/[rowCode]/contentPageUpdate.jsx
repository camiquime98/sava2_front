'use client'

import { useState, useEffect, useContext } from 'react'
import { useRouter } from 'next/navigation'
import PropTypes from 'prop-types'
import Swal from 'sweetalert2'
import AppContext from '@/context/appContext'
import MainForm from '@/components/shared/mainForm/mainForm'
import stylesMainForm from '@/components/shared/mainForm/mainform.module.css'
import InputForm from '@/components/shared/inputForm/inputForm'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import SaveRoute from '@/components/protectedRoute/saveRoute'


const ContentPageUpdate = ({rowUrl},{
    infoPage = {
        title: 'Actualización de fila',
        route: '/gestor_prueba/'
    }
}) => {
    // const rowCode = rowUrl.rowCode

    //* context
    const { changeTitle, showNavbar, showLoader } = useContext(AppContext.Context)

    //* hooks
    const router = useRouter()

    //* states
    const [rowInfoForm, setRowInfoForm] = useState({})
    const [inputsValues, setInputsValues] = useState({
        primeraColumna: '',
        segundaColumna: '',
        terceraColumna: '',
        cuartaColumna: '',
        quintaColumna: '',
    })

    console.log(rowUrl.rowCode)

    //* effects
    useEffect(() => {
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({
            routeInfo: `${infoPage.route}${rowUrl.rowCode}`,
            title: `${infoPage.title}${rowUrl.rowCode}`
        })
        loadInfoRow()
    }, [rowUrl.rowCode])

    //* methods

    const loadInfoRow = async () => {
        const { status, message, data } = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/gestion_usuarios/rowInfo/${rowUrl.rowCode}` })
        if (status === 'error') {
            console.error(message)
            return false
        }

        setRowInfoForm(data.infoRow)
        setInputsValues({
            ...inputsValues,
            primeraColumna: data.infoRow.primeraColumna,
            segundaColumna: data.infoRow.segundaColumna,
            terceraColumna: data.infoRow.terceraColumna,
            cuartaColumna: data.infoRow.cuartaColumna,
            quintaColumna: data.infoRow.quintaColumna,
        })
        changeTitle('Actualización de Fila: ' + data.infoRow.primeraColumna + ' ' + data.infoRow.segundaColumna)
    }

    const rowUpdate = () => {
        Swal.fire({
            title: 'Proceso exitoso',
            text: 'La fila se ha actualizado correctamente',
            icon: 'success'
        }).then(() => {
            router.push('/gestor_prueba')
        })
    }

    const rowNotUpdate = (message) => {
        Swal.fire({
            title: 'Upss...',
            text: message,
            icon: 'error'
        }).then(
            () => console.log(message)
        )
    }

    const validateForm = () => {
        const { primeraColumna, segundaColumna, terceraColumna, cuartaColumna, quintaColumna } = inputsValues

        if (!(primeraColumna == null && primeraColumna.length == 0)) {
            Swal.fire({
                text: 'Debe contener el campo de la primera columna',
                title: 'Error en la validaciones',
                icon: 'error'
            })

            return false
        }

        if (!(segundaColumna == null && segundaColumna.length == 0)) {
            Swal.fire({
                text: 'Debe contener el campo de la segunda columna',
                title: 'Error en la validaciones',
                icon: 'error'
            })

            return false
        }

        if (!(terceraColumna == null && terceraColumna.length == 0)) {
            Swal.fire({
                text: 'Debe contener el campo de la tercera columna',
                title: 'Error en la validaciones',
                icon: 'error'
            })

            return false
        }

        if (!(cuartaColumna == null && cuartaColumna.length == 0)) {
            Swal.fire({
                text: 'Debe contener el campo de la cuarta columna',
                title: 'Error en la validaciones',
                icon: 'error'
            })

            return false
        }

        if (!(quintaColumna == null && quintaColumna.length == 0)) {
            Swal.fire({
                text: 'Debe contener el campo de la quinta columna',
                title: 'Error en la validaciones',
                icon: 'error'
            })

            return false
        }

        return true
    }


    //* renders
    return (
        <>
            <MainForm submitText="Actualizar" inputsValues={inputsValues} url={`${process.env.NEXT_PUBLIC_API_URL}/gestion_prueba/actualizar/${rowUrl.rowCode}`} method="PUT" onSuccesResponse={rowUpdate} onErrorResponse={rowNotUpdate} onValidate={validateForm}>
                <section>
                    <div className={stylesMainForm.sectionTitle}>
                        <h2>Información de la Fila</h2>
                    </div>
                    <div className={stylesMainForm.sectionInputs}>
                        
                        <InputForm label="Primera Columna*" required={true} type="text" name="primeraColumna" valueProp={rowInfoForm.primeraColumna} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />

                        <InputForm label="Segunda Columna*" required={true} type="text" name="segundaColumna" valueProp={rowInfoForm.segundaColumna} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />

                        <InputForm label="Tercera Columna*" required={true} type="text" name="terceraColumna" valueProp={rowInfoForm.terceraColumna} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />

                        <InputForm label="Cuarta Columna*" required={true} type="text" name="cuartaColumna" valueProp={rowInfoForm.cuartaColumna} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />

                        <InputForm label="Quinta Columna*" required={true} type="text" name="quintaColumna" valueProp={rowInfoForm.quintaColumna} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />

                    </div>
                </section>

            </MainForm>
        </>
    )
}

ContentPageUpdate.propTypes = {
    rowUrl: PropTypes.object
}

export default ContentPageUpdate