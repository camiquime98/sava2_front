'use client'

import { useContext } from 'react'
import PropTypes from 'prop-types'
import SideBarLeft from '@/components/shared/sideBarLeft/sideBarLeft'
import Content from '@/components/shared/content/content'
import stylesSideBar from '@/components/shared/sideBarLeft/sideBarLeft.module.css'
import ProtectedRoute from '@/components/protectedRoute/protectedRoute'
import ItemMenu from '@/components/shared/sideBarLeft/itemMenu/itemMenu'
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
                    <li className={stylesSideBar.title}><h3>Reportar Semillas</h3></li>
                    <ItemMenu title="Mis semillas reportadas" icon={FormatListBulletedIcon} href="/reportador_semillas" />
                    <ItemMenu title="Todas las solicitudes" icon={FormatListBulletedIcon} href="/reportador_semillas/todas_las_solicitudes" />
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