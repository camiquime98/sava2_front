'use client'

import { useState, useRef } from 'react'
import PropTypes from 'prop-types'
import { Dropdown } from 'primereact/dropdown'
import { Button } from 'primereact/button'
import { Toast } from 'primereact/toast'
import { confirmDialog } from 'primereact/confirmdialog'
import DeleteIcon from '@mui/icons-material/Delete'
import FolderIcon from '@mui/icons-material/Folder'

const SavedFiltersSelector = ({
    savedFilters = [],
    selectedFilter,
    onFilterSelect,
    onFilterDelete,
    isLoading = false,
    stylesPage = {},
    className = ''
}) => {
    const toast = useRef(null)

    // Preparar opciones para el dropdown
    const filterOptions = [
        { label: 'Seleccionar filtro guardado...', value: null },
        ...savedFilters.map(filter => ({
            label: filter.fil_nombre,
            value: filter,
            data: filter
        }))
    ]

    // Manejador para cambio de filtro seleccionado
    const handleFilterChange = (e) => {
        const selectedValue = e.value
        if (onFilterSelect) {
            onFilterSelect(selectedValue)
        }
    }

    // Manejador para eliminar filtro
    const handleDeleteFilter = () => {
        if (!selectedFilter || !onFilterDelete) return

        confirmDialog({
            message: `¿Está seguro que desea eliminar el filtro "${selectedFilter.fil_nombre}"?`,
            header: 'Confirmar eliminación',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            acceptLabel: 'Eliminar',
            rejectLabel: 'Cancelar',
            accept: async () => {
                try {
                    await onFilterDelete(selectedFilter.fil_id)
                    toast.current?.show({
                        severity: 'success',
                        summary: 'Filtro eliminado',
                        detail: 'El filtro ha sido eliminado correctamente',
                        life: 3000
                    })
                } catch (error) {
                    console.error('Error eliminando filtro:', error)
                    toast.current?.show({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'No se pudo eliminar el filtro',
                        life: 3000
                    })
                }
            }
        })
    }

    return (
        <div className={`${className}`}>
            <Toast ref={toast} />
            
            <div className={stylesPage.gridFilters || 'saved-filters-container'}>
                {/* Selector de filtros guardados */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <FolderIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Filtros Guardados</span>  
                    </span>
                    <Dropdown
                        value={selectedFilter}
                        options={filterOptions}
                        onChange={handleFilterChange}
                        placeholder="Seleccionar filtro guardado..."
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={isLoading}
                    />
                </div>

                {/* Botón para eliminar filtro seleccionado */}
                {selectedFilter && (
                    <div className="p-inputgroup">
                        <span className={stylesPage.filterBox}>
                            <DeleteIcon sx={{ fontSize: 15 }}/>
                            <span className={stylesPage.tituloFiltro}>Eliminar</span>  
                        </span>
                        <Button
                            label="Eliminar Filtro"
                            severity="danger"
                            className={stylesPage.btnFilter}
                            onClick={handleDeleteFilter}
                            disabled={isLoading}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}

SavedFiltersSelector.propTypes = {
    savedFilters: PropTypes.array,
    selectedFilter: PropTypes.object,
    onFilterSelect: PropTypes.func,
    onFilterDelete: PropTypes.func,
    isLoading: PropTypes.bool,
    stylesPage: PropTypes.object,
    className: PropTypes.string,
}

export default SavedFiltersSelector