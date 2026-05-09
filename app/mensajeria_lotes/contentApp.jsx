'use client'
import { useContext } from 'react'
import PropTypes from 'prop-types'
import ItemMenu from '@/components/shared/sideBarLeft/itemMenu/itemMenu'
import SideBarLeft from '@/components/shared/sideBarLeft/sideBarLeft'
import Content from '@/components/shared/content/content'
import stylesSideBar from '@/components/shared/sideBarLeft/sideBarLeft.module.css'
import ProtectedRoute from '@/components/protectedRoute/protectedRoute'
import AppContext from '@/context/appContext'
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted'
import CampaignIcon from '@mui/icons-material/Campaign'
import FileUploadIcon from '@mui/icons-material/FileUpload'
import LinkIcon from '@mui/icons-material/Link'
import FolderZipIcon from '@mui/icons-material/FolderZip'
import HelpOutlineIcon from '@mui/icons-material/HelpOutline'
import DownloadIcon from '@mui/icons-material/Download'

const ContentApp = ({ children }) => {
    //* context
    const { appState } = useContext(AppContext.Context)
    
    //* renders
    return (
        <ProtectedRoute>
            <>
                <SideBarLeft>
                    <li className={stylesSideBar.title}>
                        <h3>Mensajería Masiva</h3>
                    </li>
                    <ItemMenu 
                        title="Lista Plantillas" 
                        icon={FormatListBulletedIcon} 
                        href="/mensajeria_lotes" 
                    />
                    <ItemMenu 
                        title="Campaña" 
                        icon={CampaignIcon} 
                        href="/mensajeria_lotes/campanas" 
                    />
                    <ItemMenu 
                        title="Plantillas descargables" 
                        icon={DownloadIcon} 
                        href="/mensajeria_lotes/plantillas_descargables" 
                    />
                    <ItemMenu 
                        title="Subir Plant. desde Archivo" 
                        icon={FileUploadIcon} 
                        href="/mensajeria_lotes/subir_plantilla" 
                    />
                    <ItemMenu 
                        title="Subir Plantilla 64" 
                        icon={FileUploadIcon} 
                        href="/mensajeria_lotes/subir_plantilla_64" 
                    />
                    <ItemMenu 
                        title="Subir Plantilla URL" 
                        icon={LinkIcon} 
                        href="/mensajeria_lotes/subir_plantilla_url" 
                    />
                    <ItemMenu 
                        title="Subir Plantilla zip" 
                        icon={FolderZipIcon} 
                        href="/mensajeria_lotes/subir_plantilla_zip" 
                    />
                    <ItemMenu 
                        title="Manual de usuario" 
                        icon={HelpOutlineIcon} 
                        href="/mensajeria_lotes/manual_usuario" 
                    />
                    <ItemMenu 
                        title="Propuesta Campagnas" 
                        icon={HelpOutlineIcon} 
                        href="/mensajeria_lotes/campagnas" 
                    />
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