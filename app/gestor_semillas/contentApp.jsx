'use client'

import { useContext } from 'react'
import PropTypes from 'prop-types'
// import Link from 'next/link'
import SideBarLeft from '@/components/shared/sideBarLeft/sideBarLeft'
import Content from '@/components/shared/content/content'
import stylesSideBar from '@/components/shared/sideBarLeft/sideBarLeft.module.css'
import ProtectedRoute from '@/components/protectedRoute/protectedRoute'
import ItemMenu from '@/components/shared/sideBarLeft/itemMenu/itemMenu'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted'
import AppContext from '@/context/appContext'

const ContentApp = ({ children }) => {

    //* context
    const { appState } = useContext(AppContext.Context)

    //* renders
    return (
        <ProtectedRoute>
            <>
                <SideBarLeft>
                    <li className={stylesSideBar.title}><h3>Facilitador De Repositorio</h3></li>
                    <ItemMenu title="Mis Casos" icon={PersonAddIcon} href="/gestor_semillas" />
                    <ItemMenu title="Todas las Incidencias" icon={FormatListBulletedIcon} href="/gestor_semillas/casos_totales" />
                </SideBarLeft>
                <Content title={appState.title}>
                    {children}
                </Content>
            </>
        </ProtectedRoute>
    )
}

ContentApp.propTypes = {
    children: PropTypes.node
}

export default ContentApp