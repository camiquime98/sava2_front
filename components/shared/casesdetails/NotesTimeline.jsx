'use client'

import PropTypes from 'prop-types'
import { Button } from 'primereact/button'
import { Typography, Chip } from '@mui/material'
import styles from './NotesTimeline.module.css'
import {
    VisibilityOff,
    Update,
    Notes,
    Comment,
    CheckCircle as CheckCircleIcon,
    ArrowUpward as ArrowUpwardIcon,
} from '@mui/icons-material'

const NotesTimeline = ({
    notes = [],
    userRoles = { isAgent: false, isDeveloper: false, isAdmin: false },
    customStyles = {},
    apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || '',
    onNoteClick,
    emptyMessage = 'Sin notas',
    emptyDescription = 'Este caso aún no tiene notas o comentarios.',
    showHiddenNotes = true
}) => {
    // Combinar estilos del componente con estilos personalizados
    const mergedStyles = { ...styles, ...customStyles }

    const getNoteIcon = (note) => {
        const iconStyle = { fontSize: '16px' }

        if (note.isHidden) {
            return <VisibilityOff style={{ ...iconStyle, color: 'white' }} />
        }

        switch (note.tipo) {
            case 'comentario':
                return <Comment style={iconStyle} />
            case 'actualizacion':
                return <Update style={iconStyle} />
            case 'escalamiento':
                return <ArrowUpwardIcon style={iconStyle} />
            case 'resolucion':
                return <CheckCircleIcon style={{ ...iconStyle, color: '#4CAF50' }} />
            default:
                return <Notes style={iconStyle} />
        }
    }

    const filteredNotes = notes.filter(note => {
        // Filtro según roles de usuario
        if (!userRoles.isAgent && !userRoles.isDeveloper && !userRoles.isAdmin) {
            return !note.isHidden
        }
        return showHiddenNotes || !note.isHidden
    })

    const handleDocumentClick = (archivo) => {
        const url = `${apiBaseUrl}/storage/${archivo}`
        window.open(url, '_blank')
    }

    const handleNoteClick = (note) => {
        if (onNoteClick) {
            onNoteClick(note)
        }
    }

    if (filteredNotes.length === 0) {
        return (
            <div className={mergedStyles.emptyNotes}>
                <Comment sx={{ fontSize: 60, mb: 1, color: 'text.disabled' }} />
                <Typography variant='h6' color='textSecondary'>{emptyMessage}</Typography>
                <Typography variant='body2'>{emptyDescription}</Typography>
            </div>
        )
    }

    return (
        <div className={mergedStyles.historialContainer}>
            {filteredNotes.map((note) => (
                <div
                    key={note.id}
                    className={`${mergedStyles.timelineItem} ${note.isHidden ? mergedStyles.hiddenNote : ''}`}
                    onClick={() => handleNoteClick(note)}
                    role={onNoteClick ? 'button' : 'article'}
                    tabIndex={onNoteClick ? 0 : undefined}
                >
                    <div className={mergedStyles.timelineMarker}>
                        {getNoteIcon(note)}
                    </div>

                    <div className={mergedStyles.timelineContent}>
                        {/* Header de la nota */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <strong>{note.usuario}</strong>
                            <small style={{ color: '#757575' }}>{note.fecha}</small>
                        </div>

                        {/* Estado de la nota */}
                        {(note.nueva || note.anterior) && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                {note.nueva && <span>Estado: {note.nueva}</span>}
                                {note.anterior && note.anterior !== note.nueva && (
                                    <span style={{ color: '#757575', fontSize: '0.875rem' }}>
                                        Anterior: {note.anterior}
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Contenido de la nota */}
                        <div
                            dangerouslySetInnerHTML={{ __html: note.Notas || note.texto || '' }}
                            style={{ marginTop: '0.5rem' }}
                        />

                        {/* Evidencias/Documentos soporte */}
                        {note.evidencias && note.evidencias.length > 0 && (
                            <div style={{ marginTop: '0.75rem' }}>
                                <strong>Documentos soporte:</strong>
                                <ul style={{ paddingLeft: '1rem', marginTop: '0.25rem' }}>
                                    {note.evidencias.map((evidencia, index) => {
                                        const archivo = evidencia.nev_archivo || evidencia.archivo || 'archivo-desconocido'
                                        const claseBoton = note.isHidden
                                            ? mergedStyles.buttonOculta
                                            : mergedStyles.buttonVisible

                                        return (
                                            <li key={index} style={{ marginTop: '0.5rem' }}>
                                                <Button
                                                    label='Ver documento'
                                                    className={`${mergedStyles.actionBtn} ${claseBoton}`}
                                                    size='small'
                                                    outlined
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        handleDocumentClick(archivo)
                                                    }}
                                                />
                                            </li>
                                        )
                                    })}
                                </ul>
                            </div>
                        )}

                        {/* Archivos individuales (para compatibilidad) */}
                        {note.archivo && !note.evidencias && (
                            <div style={{ marginTop: '0.75rem' }}>
                                <strong>Documento soporte:</strong>
                                <div style={{ marginTop: '0.25rem' }}>
                                    <Button
                                        label='Ver documento'
                                        className={`${mergedStyles.actionBtn} ${note.isHidden ? mergedStyles.buttonOculta : mergedStyles.buttonVisible}`}
                                        size='small'
                                        outlined
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            handleDocumentClick(note.archivo)
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Chips informativos */}
                        <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            {note.isHidden && (
                                <Chip
                                    label='Nota oculta'
                                    size='small'
                                    sx={{
                                        bgcolor: 'var(--text-color-secondary)',
                                        fontSize: '0.75rem',
                                        color: 'white'
                                    }}
                                />
                            )}

                            {note.tipo === 'automatica' && (
                                <Chip
                                    label='Automática'
                                    size='small'
                                    variant='outlined'
                                    sx={{ fontSize: '0.75rem' }}
                                />
                            )}

                            {note.tipo === 'escalamiento' && (
                                <Chip
                                    label='Escalamiento'
                                    size='small'
                                    sx={{
                                        bgcolor: '#ff9800',
                                        color: 'white',
                                        fontSize: '0.75rem'
                                    }}
                                />
                            )}

                            {note.tipo === 'resolucion' && (
                                <Chip
                                    label='Resolución'
                                    size='small'
                                    sx={{
                                        bgcolor: '#4CAF50',
                                        color: 'white',
                                        fontSize: '0.75rem'
                                    }}
                                />
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

NotesTimeline.propTypes = {
    notes: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        usuario: PropTypes.string.isRequired,
        fecha: PropTypes.string.isRequired,
        Notas: PropTypes.string,
        texto: PropTypes.string,
        isHidden: PropTypes.bool,
        anterior: PropTypes.string,
        nueva: PropTypes.string,
        tipo: PropTypes.string,
        evidencias: PropTypes.arrayOf(PropTypes.shape({
            nev_archivo: PropTypes.string,
            archivo: PropTypes.string,
        })),
        archivo: PropTypes.string,
    })),
    userRoles: PropTypes.shape({
        isAgent: PropTypes.bool,
        isDeveloper: PropTypes.bool,
        isAdmin: PropTypes.bool,
    }),
    customStyles: PropTypes.object,
    apiBaseUrl: PropTypes.string,
    onNoteClick: PropTypes.func,
    emptyMessage: PropTypes.string,
    emptyDescription: PropTypes.string,
    showHiddenNotes: PropTypes.bool,
}

export default NotesTimeline