'use client'

let ProtectedRoute

if (process.env.NODE_ENV === 'production') {
    // Cargar la versión para producción
    ProtectedRoute = require('./ProtectedRouteProd').default
} else {
    // Cargar la versión para pruebas/desarrollo
    ProtectedRoute = require('./ProtectedRouteDev').default
}

export default ProtectedRoute