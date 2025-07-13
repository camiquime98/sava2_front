'use client'

import { useEffect, useState, useContext } from 'react'
import { useParams } from 'next/navigation'
import Swal from 'sweetalert2'
import AppContext from '@/context/appContext'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import styles from './articuloPregunta.module.css'
import Link from 'next/link'

const ArticuloPregunta = () => {
    const { id } = useParams()
    const { changeTitle, showLoader } = useContext(AppContext.Context)
    const [pregunta, setPregunta] = useState(null)

    useEffect(() => {
        const loadPregunta = async () => {
            if (!id) {
                Swal.fire({
                    title: 'Error',
                    text: 'ID no proporcionado',
                    icon: 'error',
                })
                return
            }

            showLoader(true)

            const { status, data, message } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_incidencias/preguntas_frecuentes/${id}`,
            })

            showLoader(false)

            if (status === 'error' || !data) {
                Swal.fire({
                    title: 'Error',
                    text: message || 'No se pudo cargar la pregunta',
                    icon: 'error',
                })
                return
            }

            setPregunta(data)
            changeTitle(`Artículo Pregunta: ${data.pre_titulo}`)
        }

        loadPregunta()
    }, [id])

    if (!pregunta) return null

    return (
        <div className={styles.wrapper}>
            <div className={styles.card}>
                <Link href="/reportador_incidencias/preguntas_frecuentes" className={styles.back}>
                    ← Volver a Preguntas Frecuentes
                </Link>
                <h1 className={styles.title}>{pregunta.pre_titulo}</h1>
                <div
                    className={styles.content}
                    dangerouslySetInnerHTML={{ __html: pregunta.pre_descripcion }}
                />
            </div>
        </div>
    )
}

export default ArticuloPregunta