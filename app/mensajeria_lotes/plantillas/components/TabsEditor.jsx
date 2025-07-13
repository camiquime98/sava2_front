'use client'

import { useState } from 'react'
import { TabView, TabPanel } from 'primereact/tabview'
import PropTypes from 'prop-types'
import PreviewPlantilla from './PreviewPlantilla'
import CodeIcon from '@mui/icons-material/Code'
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye'
import '../styles/tabsEditor.css'  // Importar los nuevos estilos

const TabsEditor = ({ 
    children, 
    contenido = '', 
    previewTitle = 'Vista previa con datos simulados:',
    className = ''
}) => {
    const [activeIndex, setActiveIndex] = useState(0)

    return (
        <div className={`${className} editor-container`}>
            <TabView 
                activeIndex={activeIndex} 
                onTabChange={(e) => setActiveIndex(e.index)}
                className="custom-tabview"
            >
                <TabPanel 
                    header="Editor" 
                    leftIcon={<CodeIcon className="tab-icon" />}
                    className="editor-tab"
                >
                    <div className="editor-content">
                        {children}
                    </div>
                </TabPanel>

                <TabPanel 
                    header="Vista Previa" 
                    leftIcon={<RemoveRedEyeIcon className="tab-icon" />}
                    className="preview-tab"
                >
                    <PreviewPlantilla
                        contenido={contenido}
                        title={previewTitle}
                        showTitle={true}
                    />
                </TabPanel>
            </TabView>
        </div>
    )
}

TabsEditor.propTypes = {
    children: PropTypes.node.isRequired,
    contenido: PropTypes.string,
    previewTitle: PropTypes.string,
    className: PropTypes.string
}

export default TabsEditor