'use client'

import { useState, useEffect, useContext } from 'react'
import AppContext from '@/context/appContext'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import Swal from 'sweetalert2'
import styles from './ChangeCaseTypeModal.module.css'
import { 
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Box,
    Typography,
    CircularProgress
} from '@mui/material'
import PropTypes from 'prop-types'

const ChangeCaseTypeModal = ({ 
    isOpen, 
    onClose, 
    caseInfo, 
    onSuccess,
    customStyles = {}
}) => {
    const { showLoader } = useContext(AppContext.Context)
    
    const [herramientas, setHerramientas] = useState([])
    const [tiposCaso, setTiposCaso] = useState([])
    const [selectedHerramienta, setSelectedHerramienta] = useState('')
    const [selectedTipo, setSelectedTipo] = useState('')
    const [loading, setLoading] = useState(false)
    const [loadingTipos, setLoadingTipos] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    // Combinar estilos del componente con estilos personalizados
    const mergedStyles = { ...styles, ...customStyles }

    useEffect(() => {
        if (isOpen) {
            loadHerramientas()
        } else {
            resetForm()
        }
    }, [isOpen])

    const resetForm = () => {
        setSelectedHerramienta('')
        setSelectedTipo('')
        setTiposCaso([])
    }

    const loadHerramientas = async () => {
        setLoading(true)
        try {
            const { status, data } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/herramientas`,
                method: 'GET'
            })

            if (status === 'success') {
                setHerramientas(data || [])
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Error cargando herramientas'
                })
            }
        } catch (error) {
            console.error('Error:', error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error de conexión'
            })
        } finally {
            setLoading(false)
        }
    }

    const loadTiposCaso = async (herramientaId) => {
        if (!herramientaId) {
            setTiposCaso([])
            return
        }

        setLoadingTipos(true)
        try {
            const { status, data } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/tipos-caso/${herramientaId}`,
                method: 'GET'
            })

            if (status === 'success') {
                setTiposCaso(data || [])
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Error cargando tipos de caso'
                })
            }
        } catch (error) {
            console.error('Error:', error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error de conexión'
            })
        } finally {
            setLoadingTipos(false)
        }
    }

    const handleHerramientaChange = (event) => {
        const value = event.target.value
        setSelectedHerramienta(value)
        setSelectedTipo('')
        
        if (value) {
            loadTiposCaso(value)
        } else {
            setTiposCaso([])
        }
    }

    const handleSubmit = async () => {
        setSubmitting(true)
        try {
            const { status, message } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/cambiar-tipo-caso`,
                method: 'POST',
                body: {
                    sop_id: caseInfo.idCaso,
                    categoria: selectedHerramienta,
                    tipo: selectedTipo,
                    tcs_nm_old: caseInfo.tipoCaso || '',
                    her_nm_old: caseInfo.herramienta || ''
                }
            })

            if (status === 'success') {
                onSuccess()
                onClose()
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: message || 'No se pudo actualizar el tipo de caso'
                })
            }
        } catch (error) {
            console.error('Error:', error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Ocurrió un error al actualizar el tipo de caso'
            })
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <Dialog 
            open={isOpen} 
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            className={mergedStyles.modal}
            PaperProps={{
                className: mergedStyles.modalPaper
            }}
        >
            <DialogTitle className={mergedStyles.modalTitle}>
                <div className={mergedStyles.modalTitleContent}>
                    <i className={`fa fa-pencil ${mergedStyles.modalTitleIcon}`}></i>
                    Cambiar el Tipo de Caso
                </div>
                <Button 
                    onClick={onClose}
                    className={mergedStyles.closeButton}
                    disabled={submitting}
                >
                    <i className="fa fa-times"></i>
                </Button>
            </DialogTitle>

            <DialogContent className={mergedStyles.modalContent}>
                <Box className={mergedStyles.currentCaseInfo}>
                    <Typography variant="h6" className={mergedStyles.currentCaseTitle}>
                        Tipo de Incidente Actual
                    </Typography>
                    <div className={mergedStyles.currentCaseGrid}>
                        <div className={mergedStyles.currentCaseItem}>
                            <Typography variant="body2" className={mergedStyles.currentCaseLabel}>
                                Herramienta:
                            </Typography>
                            <Typography variant="body2" className={mergedStyles.currentCaseValue}>
                                {caseInfo.herramienta || 'N/A'}
                            </Typography>
                        </div>
                        <div className={mergedStyles.currentCaseItem}>
                            <Typography variant="body2" className={mergedStyles.currentCaseLabel}>
                                Tipo:
                            </Typography>
                            <Typography variant="body2" className={mergedStyles.currentCaseValue}>
                                {caseInfo.tipoCaso || 'N/A'}
                            </Typography>
                        </div>
                    </div>
                </Box>

                <FormControl fullWidth margin="normal" className={mergedStyles.formControl}>
                    <InputLabel className={mergedStyles.selectLabel}>
                        <i className={`fa fa-wrench ${mergedStyles.selectIcon}`}></i>
                        Herramienta del LMS
                    </InputLabel>
                    <Select
                        value={selectedHerramienta}
                        onChange={handleHerramientaChange}
                        disabled={loading || submitting}
                        label="Herramienta del LMS"
                        className={mergedStyles.select}
                    >
                        <MenuItem value="">
                            <em>Seleccione una Herramienta...</em>
                        </MenuItem>
                        {herramientas.map((herramienta) => (
                            <MenuItem key={herramienta.her_id} value={herramienta.her_id}>
                                {herramienta.her_nombre}
                            </MenuItem>
                        ))}
                    </Select>
                    {loading && (
                        <div className={mergedStyles.loadingContainer}>
                            <CircularProgress size={16} />
                            <Typography variant="caption" className={mergedStyles.loadingText}>
                                Cargando herramientas...
                            </Typography>
                        </div>
                    )}
                </FormControl>

                <FormControl fullWidth margin="normal" className={mergedStyles.formControl}>
                    <InputLabel className={mergedStyles.selectLabel}>
                        <i className={`fa fa-random ${mergedStyles.selectIcon}`}></i>
                        Tipo de Caso a Asociar
                    </InputLabel>
                    <Select
                        value={selectedTipo}
                        onChange={(e) => setSelectedTipo(e.target.value)}
                        disabled={!selectedHerramienta || loadingTipos || submitting}
                        label="Tipo de Caso a Asociar"
                        className={mergedStyles.select}
                    >
                        <MenuItem value="">
                            <em>
                                {!selectedHerramienta 
                                    ? 'Primero seleccione una herramienta...' 
                                    : 'Seleccione un tipo de caso...'
                                }
                            </em>
                        </MenuItem>
                        {tiposCaso.map((tipo) => (
                            <MenuItem key={tipo.tca_id} value={tipo.tca_id}>
                                {tipo.tca_nombre}
                            </MenuItem>
                        ))}
                    </Select>
                    {loadingTipos && (
                        <div className={mergedStyles.loadingContainer}>
                            <CircularProgress size={16} />
                            <Typography variant="caption" className={mergedStyles.loadingText}>
                                Cargando tipos de caso...
                            </Typography>
                        </div>
                    )}
                </FormControl>
            </DialogContent>

            <DialogActions className={mergedStyles.modalActions}>
                <Button
                    onClick={onClose}
                    variant="outlined"
                    disabled={submitting}
                    className={mergedStyles.cancelButton}
                >
                    Cerrar
                </Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    disabled={submitting || !selectedHerramienta || !selectedTipo}
                    className={mergedStyles.submitButton}
                >
                    {submitting ? (
                        <>
                            <CircularProgress size={16} className={mergedStyles.loadingIcon} />
                            Aplicando cambios...
                        </>
                    ) : (
                        <>
                            <i className={`fa fa-save ${mergedStyles.submitIcon}`}></i>
                            Aplicar cambio
                        </>
                    )}
                </Button>
            </DialogActions>
        </Dialog>
    )
}

ChangeCaseTypeModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    caseInfo: PropTypes.shape({
        idCaso: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        tipoCaso: PropTypes.string,
        herramienta: PropTypes.string
    }).isRequired,
    onSuccess: PropTypes.func.isRequired,
    customStyles: PropTypes.object
}

ChangeCaseTypeModal.defaultProps = {
    isOpen: false,
    caseInfo: {
        tipoCaso: '',
        herramienta: ''
    }
}

export default ChangeCaseTypeModal