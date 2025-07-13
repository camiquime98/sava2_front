// utils/plantillasUtils.js

import { DATOS_SIMULADOS } from './plantillasData'

/**
 * Extrae placeholders/variables de un contenido HTML
 * @param {string} contenido - Contenido HTML con variables {{variable}}
 * @returns {Array} Array de placeholders únicos encontrados
 */
export const extractPlaceholders = (contenido) => {
    const regex = /\{\{[\s]?[\w_]+[\s]?\}\}/g
    const matches = contenido.match(regex) || []
    return [...new Set(matches)]
}

/**
 * Reemplaza variables en contenido HTML con datos simulados
 * @param {string} contenido - Contenido HTML con variables
 * @param {Object} datos - Objeto con datos para reemplazar (opcional)
 * @returns {string} Contenido con variables reemplazadas
 */
export const reemplazarVariables = (contenido, datos = DATOS_SIMULADOS) => {
    // Validate inputs
    if (!contenido) return ''
    if (!datos || typeof datos !== 'object') {
        datos = DATOS_SIMULADOS
    }

    let resultado = contenido
    
    try {
        // Reemplazar variables definidas en datos
        Object.keys(datos).forEach(key => {
            const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g')
            resultado = resultado.replace(regex, datos[key] ?? `[${key.toUpperCase()}]`)
        })
        
        // Reemplazar variables no definidas con placeholder genérico
        resultado = resultado.replace(/\{\{[\s]*(\w+)[\s]*\}\}/g, (match, variable) => {
            return `[${variable.toUpperCase()}]`
        })
    } catch (error) {
        console.error('Error al reemplazar variables:', error)
        return contenido // Return original content on error
    }
    
    return resultado
}

/**
 * Valida los datos del formulario de plantilla
 * @param {Object} formData - Datos del formulario {nombre, contenido}
 * @returns {Object} {isValid: boolean, errors: string[]}
 */
export const validatePlantillaForm = (formData) => {
    const errors = []
    
    if (!formData.nombre || formData.nombre.trim() === '') {
        errors.push('El nombre de la plantilla es obligatorio')
    }
    
    if (!formData.contenido || formData.contenido.trim() === '') {
        errors.push('El contenido de la plantilla es obligatorio')
    }
    
    if (formData.nombre && formData.nombre.length > 100) {
        errors.push('El nombre no puede exceder 100 caracteres')
    }
    
    return {
        isValid: errors.length === 0,
        errors
    }
}

/**
 * Limpia y formatea contenido HTML
 * @param {string} contenido - Contenido HTML
 * @returns {string} Contenido limpio para mostrar en resumen
 */
export const cleanHtmlForPreview = (contenido) => {
    if (!contenido) return ''
    
    // Remover tags HTML
    const textoLimpio = contenido.replace(/<[^>]*>/g, '')
    
    // Limitar longitud
    const maxLength = 100
    if (textoLimpio.length > maxLength) {
        return textoLimpio.substring(0, maxLength) + '...'
    }
    
    return textoLimpio
}

/**
 * Genera un nombre sugerido para plantilla basado en contenido
 * @param {string} contenido - Contenido HTML
 * @returns {string} Nombre sugerido
 */
export const generateSuggestedName = (contenido) => {
    if (!contenido) return 'Nueva Plantilla'
    
    // Buscar título h1
    const h1Match = contenido.match(/<h1[^>]*>(.*?)<\/h1>/i)
    if (h1Match && h1Match[1]) {
        const titulo = h1Match[1].replace(/<[^>]*>/g, '').trim()
        if (titulo && !titulo.includes('{{')) {
            return titulo.substring(0, 50)
        }
    }
    
    // Buscar primer párrafo
    const pMatch = contenido.match(/<p[^>]*>(.*?)<\/p>/i)
    if (pMatch && pMatch[1]) {
        const parrafo = pMatch[1].replace(/<[^>]*>/g, '').trim()
        if (parrafo && !parrafo.includes('{{')) {
            return parrafo.substring(0, 50)
        }
    }
    
    return 'Nueva Plantilla'
}

/**
 * Debounce function para búsquedas
 * @param {Function} func - Función a ejecutar
 * @param {number} delay - Delay en milisegundos
 * @returns {Function} Función con debounce
 */
export const debounce = (func, delay) => {
    let timeoutId
    return (...args) => {
        clearTimeout(timeoutId)
        timeoutId = setTimeout(() => func.apply(null, args), delay)
    }
}

/**
 * Constantes para la aplicación
 */
export const CONSTANTS = {
    ROWS_PER_PAGE: 5,
    DEBOUNCE_DELAY: 700,
    MAX_NOMBRE_LENGTH: 100,
    MAX_PREVIEW_LENGTH: 100
}