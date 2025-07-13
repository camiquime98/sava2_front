'use client'

import PropTypes from 'prop-types'
import { Dropdown } from 'primereact/dropdown'
import styles from './QuickTemplatesSelector.module.css'
import {
    Check as CheckIcon,
    Quiz as QuizIcon,
    CheckCircle as CheckCircleIcon,
    PersonAdd as PersonAddIcon,
    ArrowUpward as ArrowUpwardIcon,
    Reply as ReplyIcon,
} from '@mui/icons-material'

const QuickTemplatesSelector = ({ 
    value,
    onChange,
    placeholder = 'Seleccione una plantilla de la nota',
    className = '',
    customStyles = {},
    customTemplates = null
}) => {
    // Combinar estilos del componente con estilos personalizados
    const mergedStyles = { ...styles, ...customStyles }

    // Plantillas por defecto
    const defaultTemplates = [
        { label: 'Confirmación', value: 'confirmacion', icon: <CheckIcon fontSize="small" /> },
        { label: 'Solicitud info', value: 'solicitud_info', icon: <QuizIcon fontSize="small" /> },
        { label: 'Caso resuelto', value: 'caso_resuelto', icon: <CheckCircleIcon fontSize="small" /> },
        { label: 'Usuario registrado', value: 'usuario_registrado', icon: <PersonAddIcon fontSize="small" /> },
        { label: 'Usuario actualizado', value: 'usuario_actualizado', icon: <PersonAddIcon fontSize="small" /> },
        { label: 'Escalación', value: 'escalacion', icon: <ArrowUpwardIcon fontSize="small" /> },
        { label: 'Enviar solución', value: 'enviar_solucion_1', icon: <CheckIcon fontSize="small" /> },
        { label: 'Devolver caso', value: 'devolver_caso_1', icon: <ReplyIcon fontSize="small" /> },
        { label: 'Enviar solución', value: 'enviar_solucion_2', icon: <CheckIcon fontSize="small" /> },
        { label: 'Devolver caso', value: 'devolver_caso_2', icon: <ReplyIcon fontSize="small" /> },
    ]

    // Plantillas por defecto del sistema
    const defaultTemplateMap = {
        '1': '<p>Cordial saludo,</p><p>Confirmamos que hemos recibido su caso y estamos trabajando en ello. Le informaremos pronto sobre los avances.</p><p>Saludos cordiales,</p>',
        '2': '<p>Cordial saludo,</p><p>Estimado(a),</p><p>Para avanzar con su solicitud necesitamos que nos proporcione la siguiente información adicional:</p><ul><li>Detalle específico del caso</li><li>Información complementaria necesaria</li></ul><p>Una vez recibamos esta información, procederemos inmediatamente con la atención de su caso.</p><p>Agradecemos su colaboración.</p><p>Atentamente,</p><p>Equipo de Soporte</p>',
        '3': '<p>Cordial saludo,</p><p>Estimado(a),</p><p>Tenemos el agrado de informarle que su casoha sido resuelto exitosamente.</p><p>Detalles de la solución:</p><ul><li>Se completó [acción realizada]</li><li>Se verificó [elemento verificado]</li></ul><p>Esperamos que la solución implementada satisfaga completamente sus necesidades. Si necesita cualquier aclaración o tiene alguna consulta adicional, no dude en comunicarse con nosotros.</p><p>Atentamente,</p><p>Equipo de Soporte</p>',
        '4': '<p>Cordial saludo,</p><p>Estimado(a),</p><p>Nos complace informarle que su registro ha sido completado exitosamente en nuestro sistema.</p><p>Detalles importantes:</p><ul><li>Sus credenciales de acceso han sido enviadas a su correo electrónico registrado</li><li>Por seguridad, le recomendamos cambiar su contraseña temporal al iniciar sesión por primera vez</li></ul><p>Si presenta alguna dificultad para acceder al sistema o tiene alguna consulta, no dude en contactarnos nuevamente.</p><p>Le damos la bienvenida a nuestra plataforma.</p><p>Atentamente,</p><p>Equipo de Soporte</p> ',
        '5': '<p>Cordial saludo,</p><p>Estimado(a),</p><p>Nos complace informarle que sus credenciales han sido actualizadas exitosamente en nuestro sistema.</p><p>Detalles importantes:</p><ul><li>Sus credenciales de acceso han sido enviadas a su correo electrónico registrado</li><li>Por seguridad, le recomendamos cambiar su contraseña temporal al iniciar sesión por primera vez</li></ul><p>Si presenta alguna dificultad para acceder al sistema o tiene alguna consulta, no dude en contactarnos nuevamente.</p><p>Le damos la bienvenida a nuestra plataforma.</p><p>Atentamente,</p><p>Equipo de Soporte</p>',
        '6': '<p>El casoha sido escalado al equipo de desarrollo para recibir atención especializada debido a la complejidad técnica requerida.</p><p>Detalles de la escalación:</p><ul><li>Se requiere intervención del área de desarrollo para resolver este caso</li><li>La escalación permitirá una solución más completa y especializada</li></ul><p>El equipo de desarrollo analizará el caso y procederá con la implementación de la solución correspondiente.</p>',
        '7': '<p>Se ha implementado la siguiente solución técnica para el caso</p><ul><li>Problema identificado: [descripción del problema]</li><li>Solución aplicada: [detalles de la implementación]</li><li>Cambios realizados: [listado de modificaciones]</li><li>Verificación: [pruebas realizadas]</li></ul><p>La solución ha sido probada y validada en el entorno correspondiente. El caso puede ser verificado y cerrado por el agente de soporte.</p><p>Notas adicionales para el equipo de soporte: [observaciones relevantes]</p>',
        '8': '<p>El casose devuelve al equipo de soporte por las siguientes razones:</p><ul><li>Análisis realizado: [resultado del análisis]</li><li>Motivo de devolución: [explicación detallada]</li><li>Recomendaciones: [sugerencias específicas]</li></ul><p>Acciones sugeridas para soporte:</p><ol><li>Verificar [elemento específico]</li><li>Solicitar al usuario [información faltante]</li><li>Considerar [alternativa propuesta]</li></ol><p>Esta devolución permitirá una atención más adecuada del caso desde el área de soporte.</p>',
        '9': '<p>Se ha implementado la siguiente solución:</p><ul><li>Descripción de la solución implementada</li><li>Pasos realizados</li></ul><p>El caso puede ser validado y cerrado por el agente de soporte.</p>',
        '10': '<p>El caso se devuelve al soporte por las siguientes razones:</p><ul><li>Motivo de devolución</li><li>Recomendaciones</li></ul>'
    }

    const templates = customTemplates || defaultTemplates

    const templateIndexMap = {
        confirmacion: '1',
        solicitud_info: '2',
        caso_resuelto: '3',
        usuario_registrado: '4',
        usuario_actualizado: '5',
        escalacion: '6',
        enviar_solucion_1: '7',
        devolver_caso_1: '8',
        enviar_solucion_2: '9',
        devolver_caso_2: '10'
    }

    const handleChange = (e) => {
        const selectedValue = e.value
        const templateId = templateIndexMap[selectedValue]
        const content = defaultTemplateMap[templateId] || ''
        
        if (onChange) {
            onChange({
                value: selectedValue,
                template: content,
                originalEvent: e
            })
        }
    }

    return (
        <div className={`${mergedStyles.selectContainer} ${className}`}>
            <Dropdown
                value={value}
                options={templates}
                onChange={handleChange}
                placeholder={placeholder}
                className={`${mergedStyles.select} ${mergedStyles.selectInput}`}
                optionLabel="label"
                valueTemplate={(option) => (
                    option ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {option.icon}
                            <span>{option.label}</span>
                        </div>
                    ) : placeholder
                )}
                itemTemplate={(option) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {option.icon}
                        <span>{option.label}</span>
                    </div>
                )}
            />
        </div>
    )
}

QuickTemplatesSelector.propTypes = {
    value: PropTypes.string,
    onChange: PropTypes.func.isRequired,
    placeholder: PropTypes.string,
    className: PropTypes.string,
    customStyles: PropTypes.object,
    customTemplates: PropTypes.arrayOf(PropTypes.shape({
        label: PropTypes.string.isRequired,
        value: PropTypes.string.isRequired,
        icon: PropTypes.element,
    })),
}

export default QuickTemplatesSelector