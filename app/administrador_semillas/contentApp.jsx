'use client'

import { useContext } from 'react'
import PropTypes from 'prop-types'

// Componentes
import SideBarLeft from '@/components/shared/sideBarLeft/sideBarLeft'
import Content from '@/components/shared/content/content'
import ProtectedRoute from '@/components/protectedRoute/protectedRoute'
import AppContext from '@/context/appContext'
import ItemsSubMenu from '@/components/shared/sideBarLeft/itemsSubMenu/itemsSubMenu'

// Estilos
import stylesSideBar from '@/components/shared/sideBarLeft/sideBarLeft.module.css'

// Iconos
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest'
import Diversity2Icon from '@mui/icons-material/Diversity2'

const ContentApp = ({ children }) => {

    //* context
    const { appState } = useContext(AppContext.Context)

    return (
        <>
            <ProtectedRoute>
                <SideBarLeft>

                    <li className={stylesSideBar.title} ><h3>Administrador de Semillas</h3></li>
                    <ItemsSubMenu title="Géstion Curricular" icon={Diversity2Icon}
                        items={[
                            { href: '/administrador_semillas', titleItem: 'Semillas' },


                        ]} />
                    <ItemsSubMenu title="Configuración" icon={SettingsSuggestIcon}
                        items={[
                            { href: '/administrador_semillas/equipos', titleItem: 'Equipos' },
                            { href: '/administrador_semillas/estado_caso', titleItem: 'Estados de Caso' },
                            { href: '/administrador_semillas/equipo_gestores', titleItem: 'Gestores en Equipos' }

                        ]} />
                </SideBarLeft>
                <Content title={appState.title}>
                    {children}
                </Content>
            </ProtectedRoute>
        </>
    )
}

ContentApp.propTypes = {
    children: PropTypes.node
}

export default ContentApp