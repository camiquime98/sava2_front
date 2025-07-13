'use client'

import { useContext, useEffect, useState } from 'react'
import AppContext from '@/context/appContext'
import Link from 'next/link'
import PropTypes from 'prop-types'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import SliderSection from '@/components/shared/sliderSection/sliderSection'
import styles from './preguntasFrecuentes.module.css'

const PreguntasFrecuentes = ({ infoPage }) => {
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    const [category, setCategory] = useState([])
    const [stateCateg, setStateCateg] = useState([])

    useEffect(() => {
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        changeUserInfo({ ...userInfo, role: infoPage.role })

        loadBanners()
    }, [])

    const loadBanners = async () => {
        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_incidencias/preguntas_frecuentes`,
            method: 'POST',
            body: { idCurrentUser: userInfo.id },
        })

        if (status === 'success') {
            setCategory(data.categoriasPreguntas)
            setStateCateg(data.estadosPreguntas)
        } else {
            console.log(message)
        }

        showLoader(false)
    }

    return (
        <div className={styles.content}>
            <div className={styles.slider}>
                <SliderSection />
                <div className={styles.sectionTitle}>
                    {category.map((itemCategoria) => (
                        <div key={itemCategoria.id} className={styles.faqItem}>
                            <h3>{itemCategoria.cpr_nombre}</h3>
                            {stateCateg.map((itemPregunta) =>
                                itemPregunta.lms_pregunta_categoria_cpr_id === itemCategoria.cpr_id ? (
                                    <Link
                                        key={itemPregunta.pre_id}
                                        href={`/reportador_incidencias/preguntas_frecuentes/articulo/${itemPregunta.pre_id}`}
                                        className={styles.linkPregunta}
                                    >
                                        {itemPregunta.pre_titulo}
                                    </Link>
                                ) : null
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

PreguntasFrecuentes.propTypes = {
    infoPage: PropTypes.object.isRequired
}

export default PreguntasFrecuentes