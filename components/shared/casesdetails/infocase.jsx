'use client'

import PropTypes from 'prop-types'
import { Button } from 'primereact/button'
import Image from 'next/image'
import Divider from '@mui/material/Divider'

import logo_sofia from '@/images/logos/logo_sofia_plus.png'
import styles from './InfoCase.module.css'
import {
    Event as EventIcon,
    Person as PersonIcon,
    Fingerprint as FingerprintIcon, 
    ControlCamera as ControlCameraIcon, 
    Gamepad as GamepadIcon, 
    MergeType as MergeTypeIcon,
    AttachFile as AttachFileIcon, 
    Link as LinkIcon, 
    DriveFileMove as DriveFileMoveIcon,
    Flag as FlagIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
} from '@mui/icons-material'

import EditIcon from '@mui/icons-material/Edit'

const InfoCase = ({ 
    caseInfo = {},
    onChangeAgent,
    onChangeCaseType,
    onToggleSofiaPlus,
    className = '',
    showActions = true,
    customStyles = {},
    updatenotes
}) => {
    // Combinar estilos del componente con estilos personalizados
    const mergedStyles = { ...styles, ...customStyles }

    const renderGridItem = (icon, label, value, isLink = false, linkText = 'Ver Link') => {
        if (!value) return null
        
        return (
            <div className={mergedStyles.gridItem}>
                <span className={mergedStyles.label}>
                    {icon && <span className={mergedStyles.icon}>{icon}</span>}
                    {label}:
                </span>
                <span className={mergedStyles.value}>
                    {isLink ? (
                        <a href={value} target="_blank" rel="noopener noreferrer">
                            {linkText}
                        </a>
                    ) : value}
                </span>
            </div>
        )
    }
    
    const renderTipoCasoItem = () => {
        return (
            <div className={mergedStyles.gridItem}>
                <span className={mergedStyles.label}>
                    <span className={mergedStyles.icon}>
                        <MergeTypeIcon fontSize="small" />
                    </span>
                    Tipo Caso:
                </span>
                <div className={`${mergedStyles.value} ${mergedStyles.tipoCasoContainer}`}>
                    <div className={mergedStyles.tipoCasoItem}>
                        <strong>Herramienta:</strong> {caseInfo.herramienta || 'N/A'}
                    </div>
                    <div className={mergedStyles.tipoCasoItem}>
                        <strong>Tipo:</strong> {caseInfo.tipoCaso || 'N/A'}
                    </div>
                    
                    {/* ACCIONES */}
                    <div className={mergedStyles.actionContainer}>
                        <span className={mergedStyles.actionLabel}>Acciones:</span>
                        
                        {/* Botón cambiar tipo de caso */}
                        <button
                            onClick={handleChangeCaseType}
                            title="Cambiar el tipo de caso para la incidencia escalada"
                            className={mergedStyles.actionButton}
                        >
                            <EditIcon fontSize="small" />
                        </button>
                        
                        {/* Sofia Plus */}
                        {caseInfo.estado !== 'SOLUCIONADO' && 
                        caseInfo.estado !== 'CERRADO' && 
                        caseInfo.estado !== 'EXPIRADO' && 
                        caseInfo.estado !== 'ANULADO' && (
                            <>
                                {/* Botón Sofia Plus con ícono de verificación */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <button
                                        onClick={handleToggleSofiaPlus}
                                        title="Clasificar el Incidente como SOFIA Plus"
                                        className={mergedStyles.actionButton}
                                    >
                                        <Image 
                                            src={logo_sofia}
                                            alt="Sofia Plus"
                                            width={60}
                                            height={20}
                                            style={{ objectFit: 'contain' }}
                                            onError={(e) => {
                                                e.target.style.display = 'none'
                                                e.target.nextSibling.style.display = 'inline'
                                            }}
                                        />
                                            
                                        <span style={{ display: 'none', color: '#ff9800', fontWeight: 'bold' }}>
                                            SOFIA+
                                        </span>
                                    </button>
                                    
                                    {/* Ícono de estado Sofia Plus */}
                                    {caseInfo.verificacionSofia === true && (
                                        <CheckCircleIcon sx={{ fontSize: 15, color: 'green' }} title="Caso clasificado como Sofia Plus" />
                                    )}
                                    {caseInfo.verificacionSofia === false && (
                                        <CancelIcon sx={{ fontSize: 15, color: 'red' }} title="Caso clasificado como LMS" />
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        )
    }   

    const handleChangeCaseType = async () => {
        if (!onChangeCaseType) return
        
        try {
            await onChangeCaseType()
            // Only update notes after successful completion
            if (updatenotes) {
                await updatenotes()
            }
        } catch (error) {
            console.error('Error al cambiar tipo de caso:', error)
        }
    }

    const handleToggleSofiaPlus = () => {
        if (!onToggleSofiaPlus) return
        
        // Simplemente llamar a la función que maneja toda la lógica
        onToggleSofiaPlus()
    }

    return (
        <section className={`${mergedStyles.sectionShadow} ${className}`}>
            <section className={mergedStyles.sectionDetalle}>
                <div className={mergedStyles.gridTop}>
                    {renderGridItem(
                        <FingerprintIcon fontSize="small" />, 
                        'ID', 
                        caseInfo.idCaso
                    )}
                    
                    {renderGridItem(
                        <EventIcon fontSize="small" />, 
                        'Fecha', 
                        caseInfo.fecha
                    )}
                    
                    {renderGridItem(
                        <FlagIcon fontSize="small" />, 
                        'Estado', 
                        caseInfo.estado
                    )}
                    
                    {renderGridItem(
                        <PersonIcon fontSize="small" />, 
                        'Usuario', 
                        caseInfo.usuario
                    )}
                    
                    {renderGridItem(
                        <ControlCameraIcon fontSize="small" />, 
                        'Centro', 
                        caseInfo.centro
                    )}
                    
                    {renderGridItem(
                        <GamepadIcon fontSize="small" />, 
                        'Ambiente', 
                        caseInfo.ambiente
                    )}
                    
                    {renderTipoCasoItem()}
                    
                    {renderGridItem(
                        null, 
                        'Desde cuando el incidente', 
                        caseInfo.fechaProblema
                    )}
                    
                    {renderGridItem(
                        <EventIcon fontSize="small" />, 
                        'Fecha de Asignación', 
                        caseInfo.fecha
                    )}
                    
                    {renderGridItem(
                        <AttachFileIcon fontSize="small" />, 
                        'Fichas', 
                        caseInfo.fichas
                    )}
                    
                    {renderGridItem(
                        <PersonIcon fontSize="small" />, 
                        'Usuario Afectado', 
                        caseInfo.usuario
                    )}
                    
                    {renderGridItem(
                        <MergeTypeIcon fontSize="small" />, 
                        'Descripción', 
                        caseInfo.descripcion
                    )}
                    
                    {renderGridItem(
                        <PersonIcon fontSize="small" />, 
                        'Agente Asignado', 
                        caseInfo.agente
                    )}
                    
                    {renderGridItem(
                        <LinkIcon fontSize="small" />, 
                        'Link de evidencia del caso', 
                        caseInfo.link,
                        true,
                        'Ver Link'
                    )}
                    
                    {renderGridItem(
                        <DriveFileMoveIcon fontSize="small" />, 
                        'Archivo de evidencia del caso', 
                        caseInfo.archivoEvidencia,
                        true,
                        'Ver Archivo'
                    )}
                </div>
            </section>
            
            {showActions && (
                <>
                    <Divider sx={{ my: 3 }} />
                    <section>
                        <div className={mergedStyles.actionBtns}>
                            <Button 
                                label="Cambiar Agente"
                                outlined
                                className={mergedStyles.actionBtn}    
                                onClick={onChangeAgent}
                            />
                        </div>
                    </section>
                </>
            )}
        </section>
    )
}

InfoCase.propTypes = {
    caseInfo: PropTypes.shape({
        idCaso: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        fecha: PropTypes.string,
        estado: PropTypes.string,
        usuario: PropTypes.string,
        centro: PropTypes.string,
        ambiente: PropTypes.string,
        tipoCaso: PropTypes.string,
        herramienta: PropTypes.string,
        tca_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        verificacionSofia: PropTypes.bool,
        sop_verificacion_sofia: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        fechaProblema: PropTypes.string,
        fichas: PropTypes.string,
        descripcion: PropTypes.string,
        link: PropTypes.string,
        archivoEvidencia: PropTypes.string,
        agente: PropTypes.string,
    }),
    onChangeAgent: PropTypes.func,
    onChangeCaseType: PropTypes.func,
    onToggleSofiaPlus: PropTypes.func,
    className: PropTypes.string,
    showActions: PropTypes.bool,
    customStyles: PropTypes.object,
    updatenotes: PropTypes.func
}

export default InfoCase