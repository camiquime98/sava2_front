'use client'

import { useState, useEffect, useContext } from 'react'
import { useRouter } from 'next/navigation'
import PropTypes from 'prop-types'
import Swal from 'sweetalert2'
import AppContext from '@/context/appContext'
import MainForm from '@/components/shared/mainForm/mainForm'
import stylesMainForm from '@/components/shared/mainForm/mainform.module.css'
import stylesPage from './stylesPage.module.css'
import InputForm from '@/components/shared/inputForm/inputForm'
import ModalView from '@/components/shared/modalView/modalView'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import InfoRounded from '@mui/icons-material/InfoRounded'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material'
import TextSnippetIcon from '@mui/icons-material/TextSnippet'
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner'

const ContentPageUpdate = ({ rowUrl }, {
    infoPage = {
        title: 'Caso asignado',
        route: '/gestion_incidencias/caso_reportado'
    }
}) => {

    //* context
    const { changeTitle, showNavbar, showLoader } = useContext(AppContext.Context)

    //* hooks
    const router = useRouter()

    //* states
    const [listState, setListState] =  useState([])
    const [caseInfoForm, setCaseInfoForm] = useState({})
    const [newNoteValues, setNewNoteValues] = useState({
        Estado: '',
        notaOculta: '',
        Notas: ''
    })
    const [notas, setNotas] = useState([])
    const [inputsValues, setInputsValues] = useState({
        fechaAsignacion: '',
        estado: '',
        usuario: '',
        centro: '',
        ambiente: '',
        tipoCaso: '',
        fechaDesde: '',
        fichas: '',
        usuarioAfectado: '',
        descripcionIncidente: '',
        linkEvidencia: '',
        archivoEvidencia: '',
        agenteAsignado: '',
    })


    //* effects
    useEffect(() => {
        const fetchData = async () => {
            showLoader(true)
            await loadInfoCase()
            await loadStates()
            showLoader(false)
        }
    
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({
            routeInfo: `${infoPage.route}${rowUrl.rowCode}`,
            title: `${infoPage.title}${rowUrl.rowCode}`
        })
        
        fetchData()
        
    }, [])

    //* methods

    const loadInfoCase = async () => {
        const { status, message, data } = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/gestion_prueba/rowInfo/${rowUrl.rowCode}` })
        if (status === 'error') {
            console.error(message)
            return false
        }

        setCaseInfoForm(data.infoRow)
        setInputsValues({
            ...inputsValues,
            fechaAsignacion: data.infoRow.userStartIssue,
            estado: data.infoRow.estado,
            usuario: data.infoRow.usuario,
            centro: data.infoRow.centro,
            ambiente: data.infoRow.ambiente,
            tipoCaso: data.infoRow.tipoCaso,
            fechaDesde: data.infoRow.fechaDesde,
            fichas: data.infoRow.fichas,
            usuarioAfectado: data.infoRow.usuarioAfectado,
            descripcionIncidente: data.infoRow.descripcionIncidente,
            linkEvidencia: data.infoRow.linkEvidencia,
            archivoEvidencia: data.infoRow.archivoEvidencia,
            agenteAsignado: data.infoRow.agenteAsignado,
            fecha: data.infoRow.fecha,
            usuarioN: data.infoRow.usuario,
            estadoN: data.infoRow.estado,
            observaciones: data.infoRow.observaciones,
        })
        changeTitle('Actualización de usuario: ' + data.infoRow.primeraColumna + ' ' + data.infoRow.segundaColumna)
    }

    const loadStates = async () => {
        try {

            const { status, message, data } = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/gestion_incidencias/tipos_estado_caso` })
    
            if (status === 'error') {
                console.error(message)
                return setListState([])
            }
        
            setListState(Array.isArray(data) ? data : [])

        } catch (error) {
            console.error('Error loading states:', error)
            setListState([])
        }
        
    }

    const rowUpdate = () => {
        Swal.fire({
            title: 'Proceso exitoso',
            text: 'El usuario se ha actualizado correctamente',
            icon: 'success'
        }).then(() => {
            router.push('/gestion_incidencias')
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
        const { primeraColumna } = inputsValues
    
        if (!primeraColumna || primeraColumna.trim() === '') {
            Swal.fire({
                text: 'Debe asignar un valor a la fila',
                title: 'Error en la validaciones',
                icon: 'error'
            })
    
            return false
        }
        return true
    }

    const handleSaveNote = () => {
        setNotas(prev => [...prev, newNoteValues])
        setNewNoteValues({
            Estado: '',
            notaOculta: '',
            Notas: ''
        })
    }

    //* renders
    return (
        <>

            <MainForm submitText="Actualizar" inputsValues={inputsValues} url={`${process.env.NEXT_PUBLIC_API_URL}/gestion_prueba/actualizar/${rowUrl.rowCode}`} method="PUT" onSuccesResponse={rowUpdate} onErrorResponse={rowNotUpdate} onValidate={validateForm}>
                
                <section>
                    <div className={stylesMainForm.sectionTitle}>
                        <h2> <InfoRounded />Información del Caso</h2>
                    </div>
                    <div className={stylesMainForm.sectionInputs}>
                        <InputForm label="Fecha de Asignación:" required={true} type="date" name="fechaAsignacion" valueProp={caseInfoForm.userContractStart} disabled={true} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Estado:" required={true} type="text" name="estado" valueProp={caseInfoForm.estado}  disabled={true} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Usuario:" required={true} type="text" name="nombreUsuario" valueProp={caseInfoForm.usuario} disabled={true} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Centro:" required={true} type="text" name="centro" valueProp={caseInfoForm.centro} disabled={true} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Ambiente:" required={true} type="text" name="ambiente" valueProp={caseInfoForm.ambiente} disabled={true} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Tipo de Caso:" required={true} type="text" name="tipoCaso" valueProp={caseInfoForm.tipoCaso} disabled={true} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Fecha Desde:" required={true} type="date" name="fechaDesde" valueProp={caseInfoForm.fechaDesde} disabled={true} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Fichas:" required={true} type="text" name="fichas" valueProp={caseInfoForm.fichas} disabled={true} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Usuario Afectado:" required={true} type="text" name="usuarioAfectado" valueProp={caseInfoForm.usuarioAfectado} disabled={true} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Descripción del incidente:" required={true} type="text" name="descripcionIncidente" valueProp={caseInfoForm.descripcionIncidente} disabled={true} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Link de evidencia:" required={true} type="text" name="linkEvidencia" valueProp={caseInfoForm.linkEvidencia} disabled={true} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Archivo de evidencia:" required={true} type="text" name="archivoEvidencia" valueProp={caseInfoForm.archivoEvidencia} disabled={true} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Agente Asignado:" required={true} type="text" name="agenteAsignado" valueProp={caseInfoForm.agenteAsignado} disabled={true} specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                    </div>
                </section>
                
                {/* Sección de Notas */}
                <section>
                    <div className={stylesPage.sectionNotes}>
                        <ModalView 
                            textTitle="Agregar nueva nota" 
                            buttonOutSideText="Agregar Nota" 
                            buttonText="Guardar" 
                            modalSize="40vw" 
                            secondFuntionality={handleSaveNote} 
                        >

                            <div className={stylesMainForm.sectionInputs}>
                                <InputForm label="Estado" required={true} type="select" name="Estado" specialConf={{ 
                                    options: Array.isArray(listState) ? listState.map(item => ({ code: item.code || item.id || '', name: item.name || item.nombre || '' })) : [],
                                    valueState: newNoteValues,
                                    setValueState: setNewNoteValues
                                }} />

                                <InputForm label="¿Es una nota oculta?" required={true} type="text" name="notaOculta" specialConf={{ 
                                    valueState: newNoteValues, 
                                    setValueState: setNewNoteValues 
                                }} />

                                <InputForm label="Notas" required={false} type="text" name="Notas" specialConf={{
                                    valueState: newNoteValues, 
                                    setValueState: setNewNoteValues 
                                }} />
                            </div>
                        </ModalView>
                    </div>
                </section>
                
                {/* Sección con Acordeón */}
                <section>
                    <div className={stylesMainForm.sectionTitle}>
                        <h2> <TextSnippetIcon />Notas del Caso</h2>
                        <h3> A continuación se muestran las notas del caso</h3>
                    </div>
                    
                    {notas.map((nota, index) => (
                        <Accordion key={index}>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                <div className={stylesMainForm.sectionTitle}>
                                    <h2><DocumentScannerIcon/> Nota No. {index + 1}</h2>
                                </div>
                            </AccordionSummary>
                            <AccordionDetails>
                                <div className={stylesMainForm.sectionInputs}>
                                    <InputForm label="Fecha:" required={true} type="date" name="fecha" valueProp={caseInfoForm.fecha} disabled={true} specialConf={{
                                        valueState: inputsValues,
                                        setValueState: setInputsValues
                                    }} />

                                    <InputForm label="Usuario:" required={true} type="text" name="usuario" valueProp={caseInfoForm.usuarioN} disabled={true} specialConf={{
                                        valueState: inputsValues,
                                        setValueState: setInputsValues
                                    }} />

                                    <InputForm label="Estado:" required={true} type="text" name="estado" valueProp={caseInfoForm.estadoN} disabled={true} specialConf={{
                                        valueState: inputsValues,
                                        setValueState: setInputsValues
                                    }} />

                                    <InputForm label="Observaciones:" required={true} type="text" name="observaciones" valueProp={caseInfoForm.observaciones} disabled={true} specialConf={{
                                        valueState: inputsValues,
                                        setValueState: setInputsValues
                                    }} />                                    
                                    
                                </div>
                            </AccordionDetails>
                        </Accordion>
                    ))}

                </section>
                
            </MainForm>
        </>
    )
}

ContentPageUpdate.propTypes = {
    rowUrl: PropTypes.object
}

export default ContentPageUpdate