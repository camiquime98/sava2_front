'use client'

import PreguntasFrecuentes from '@/components/shared/preguntasFrecuentes/preguntasFrecuentes'

const Page = () => {
    return (
        <PreguntasFrecuentes
            infoPage={{
                title: 'Preguntas Frecuentes',
                route: '/reportador_incidencias',
                role: 'REPORTADOR INCIDENCIAS LMS',
            }}
        />
    )
}

export default Page