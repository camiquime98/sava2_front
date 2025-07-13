'use client'

import { useContext, useEffect, useState } from 'react'
// import { FilterMatchMode } from 'primereact/api'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import stylesPage from './contentApp.module.css'
import SliderSection from '@/components/shared/sliderSection/sliderSection'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'


const testPage = ({
    infoPage = {
        title: 'Preguntas Frecuentes',
        route: '/agente_incidencia',
        role: 'Agente de Incidencia'
    }
}) => {

    //* context
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    //* states
    const [category, setCategory] = useState([])
    const [stateCateg, setStateCateg] = useState([])

    //* effects
    useEffect(() => {
        //* load init page
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({
            routeInfo: infoPage.route,
            title: infoPage.title,
            role: infoPage.role
        })
        changeUserInfo({
            ...userInfo,
            role: infoPage.role
        })
        loadBanners()

    }, [])

    //* methods
    const loadBanners = async () => {

        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/preguntas_frecuentes`,
            method: 'POST',
            body: {
                idCurrentUser: userInfo.id,
            }
        })

        if (status === 'success') {
            const { categoriasPreguntas, estadosPreguntas } = data
            console.log(categoriasPreguntas)
            setCategory(categoriasPreguntas)
            setStateCateg(estadosPreguntas)
        }

        if (status === 'error') {
            console.log(message)
            showLoader(false)
            return false
        }


        showLoader(false)

        showLoader(false)
    }

    //* renders

    return (
        <div className={stylesPage.content}>
            <div className={stylesPage.slider}>
                <SliderSection />
                <div className={stylesPage.sectionTitle}>

                    {category.map((itemCategoria) => (
                        <div key={itemCategoria.id} className={stylesPage.faqItem}>
                            <h3>{itemCategoria.cpr_nombre}</h3>

                            {stateCateg.map((itemPregunta) => {


                                return itemPregunta.lms_pregunta_categoria_cpr_id === itemCategoria.cpr_id && (
                                    <p key={itemPregunta.id}>{itemPregunta.pre_titulo}</p>
                                )
                            })}
                        </div>
                    ))}


                </div>
            </div>
        </div>
    )
}

testPage.propTypes = {
    infoPage: PropTypes.object
}

export default testPage